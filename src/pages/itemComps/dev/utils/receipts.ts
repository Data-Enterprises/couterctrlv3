// Utils
import { normalizeProductCode } from "../../../../utils/productCode";
import { inBatches } from "../../../../utils/paging";
import { pricedUnits } from "../../../../utils/pricedUnits";
import { SIDES } from ".";
import { soldAs } from "./prices";
import { sideOf } from "./report";
import { storeKey } from "./rows";

// Interfaces
import type { Side } from "../../../../components-dev/compare/interfaces";
import type { TransactionListItem } from "../../../../interfaces";
import type {
  CartPart,
  CartSums,
  ListCarts,
  ReceiptBatch,
} from "../../../../interfaces/itemComps";
import type {
  BasketSums,
  Cart,
  DayRange,
  PairCodes,
  ReceiptLoad,
  StoreParts,
  WeekParts,
} from "../interfaces";

/** Above this many stores, reading every receipt is asked about first. */
export const MANY_STORES = 50;

/** The most receipts asked for in one read. */
const BATCH_IDS = 600;

/** Company 20 sells money orders under this code; a $500 one isn't a big cart. */
const MONEY_ORDER = { company: 20, code: "999" };

/** A week's receipts in reads of one store each, which is what the server answers fastest. An id starts with its storeid. */
export const planOf = (ids: string[], end: string): ReceiptBatch[] => {
  const byStore = new Map<string, string[]>();
  for (const id of new Set(ids)) {
    const store = id.split("-")[0];
    const held = byStore.get(store);
    if (held) held.push(id);
    else byStore.set(store, [id]);
  }
  return [...byStore].flatMap(([store, all]) =>
    inBatches(all, BATCH_IDS).map((batch, i) => ({
      key: `${end}|${store}|${i}`,
      ids: batch,
    })),
  );
};

/**
 * Adds a page of lines to the carts they belong to; a receipt can run over two pages.
 * The receipt is `sale_id` at its shop: these lines carry no `transaction_id`, and two
 * shops on one storeid can share an id.
 *
 * Spend is `total_sales` less its tax: the server's `net_sales` takes coupons off
 * twice. A line with no code is a payment, not an item. Food Giant rings weighed
 * items with no quantity, so a line with only a weight is one item. `regular` is each
 * item's regular price by store, so a deal here is what it is in Deals.
 */
export const addLines = (
  carts: Map<string, Cart>,
  names: Record<string, string>,
  lines: TransactionListItem[],
  codes: PairCodes,
  companyOf: (storeid: number) => number,
  regular: Map<string, number>,
) => {
  for (const l of lines) {
    const code = normalizeProductCode(l.product_code);
    if (
      !code ||
      (code === MONEY_ORDER.code &&
        companyOf(l.storeid) === MONEY_ORDER.company)
    )
      continue;
    const store = storeKey(l.storeid, l.store_number);
    const key = `${store}|${l.sale_id}`;
    let cart = carts.get(key);
    if (!cart) {
      cart = {
        store,
        items: 0,
        spend: 0,
        codes: new Set(),
        kinds: { A: new Set(), B: new Set() },
      };
      carts.set(key, cart);
    }
    const items = l.qty || Math.sign(l.weight ?? 0);
    cart.items += items;
    const spend = (l.total_sales ?? 0) - (l.total_rounded_tax ?? 0);
    cart.spend += spend;
    if (items <= 0) continue;
    cart.codes.add(code);
    if (!names[code] && l.product_description)
      names[code] = l.product_description;
    const side = sideOf(codes, code);
    if (side) {
      const paid = spend / (pricedUnits(l.qty ?? 0, l.weight) || 1);
      cart.kinds[side].add(
        soldAs(
          l.price_type ?? "",
          paid,
          regular.get(`${store}|${code}`) ?? null,
        ),
      );
    }
  }
};

const noCarts = (): CartSums => ({ carts: 0, items: 0, spend: 0, small: 0 });

const addCart = (sums: CartSums, cart: Cart) => {
  sums.carts += 1;
  sums.items += cart.items;
  sums.spend += cart.spend;
  if (cart.items > 0 && cart.items <= 3) sums.small += 1;
};

/** Carts added up by store. One holding a list at a deal price and at the regular one is a deal cart. */
export const tallyCarts = (
  carts: Iterable<Cart>,
  codes: PairCodes,
): CartPart[] => {
  const parts = new Map<
    string,
    {
      sums: Record<Side, Omit<ListCarts, "codes" | "counts">>;
      along: Record<Side, Map<string, number>>;
      both: number;
    }
  >();
  for (const cart of carts) {
    let part = parts.get(cart.store);
    if (!part) {
      const sums = () => ({
        all: noCarts(),
        deal: noCarts(),
        regular: noCarts(),
      });
      part = {
        sums: { A: sums(), B: sums() },
        along: { A: new Map(), B: new Map() },
        both: 0,
      };
      parts.set(cart.store, part);
    }
    for (const side of SIDES) {
      const kinds = cart.kinds[side];
      if (!kinds.size) continue;
      addCart(part.sums[side].all, cart);
      if (kinds.has("deal")) addCart(part.sums[side].deal, cart);
      else if (kinds.has("regular")) addCart(part.sums[side].regular, cart);
      const along = part.along[side];
      for (const code of cart.codes)
        if (!sideOf(codes, code)) along.set(code, (along.get(code) ?? 0) + 1);
    }
    if (cart.kinds.A.size && cart.kinds.B.size) part.both += 1;
  }
  return [...parts].map(([store, p]) => ({
    store,
    A: {
      ...p.sums.A,
      codes: [...p.along.A.keys()],
      counts: [...p.along.A.values()],
    },
    B: {
      ...p.sums.B,
      codes: [...p.along.B.keys()],
      counts: [...p.along.B.values()],
    },
    both: p.both,
  }));
};

/** The parts for the report's weeks, at the store picked or all of them. */
export const partsOf = (
  plan: Record<string, ReceiptBatch[]>,
  parts: Record<string, CartPart[]>,
  now: DayRange[],
  store: string | null,
): CartPart[] =>
  now
    .flatMap((d) => plan[d.end] ?? [])
    .flatMap((b) => parts[b.key] ?? [])
    .filter((p) => !store || p.store === store);

/** Each week's parts. Null while a week is still being read, or its receipts weren't found, so part of one never reads as a slow week. */
export const weekParts = (
  plan: Record<string, ReceiptBatch[]>,
  parts: Record<string, CartPart[]>,
  failed: string[],
  now: DayRange[],
  store: string | null,
): WeekParts[] =>
  now.map((days) => {
    const load = receiptLoad(plan, parts, failed, [days]);
    return {
      days,
      parts:
        load.done && !load.lostWeek
          ? partsOf(plan, parts, [days], store)
          : null,
    };
  });

/** Every store's own parts, added up, most carts first. */
export const storeParts = (parts: CartPart[]): StoreParts[] => {
  const byStore = new Map<string, CartPart[]>();
  for (const p of parts) {
    const held = byStore.get(p.store);
    if (held) held.push(p);
    else byStore.set(p.store, [p]);
  }
  const count = ({ sums }: StoreParts) =>
    sums.A.all.carts + sums.B.all.carts - sums.both;
  return [...byStore]
    .map(([key, own]) => ({ key, parts: own, sums: basketSums(own) }))
    .sort((a, b) => count(b) - count(a));
};

/** Every part together. */
export const basketSums = (parts: CartPart[]): BasketSums => {
  const total: BasketSums = {
    A: { all: noCarts(), deal: noCarts(), regular: noCarts() },
    B: { all: noCarts(), deal: noCarts(), regular: noCarts() },
    both: 0,
  };
  for (const p of parts) {
    total.both += p.both;
    for (const side of SIDES)
      for (const kind of ["all", "deal", "regular"] as const) {
        const to = total[side][kind];
        const from = p[side][kind];
        to.carts += from.carts;
        to.items += from.items;
        to.spend += from.spend;
        to.small += from.small;
      }
  }
  return total;
};

/** How far the receipts for these weeks have got. */
export const receiptLoad = (
  plan: Record<string, ReceiptBatch[]>,
  parts: Record<string, CartPart[]>,
  failed: string[],
  now: DayRange[],
): ReceiptLoad => {
  const load: ReceiptLoad = {
    planned: true,
    weeks: 0,
    read: 0,
    total: 0,
    missing: 0,
    lostWeek: false,
    done: true,
  };
  for (const { end } of now) {
    const batches = plan[end];
    if (!batches) {
      if (failed.includes(end)) load.lostWeek = true;
      else load.planned = load.done = false;
      continue;
    }
    let left = 0;
    for (const b of batches) {
      load.total += b.ids.length;
      if (parts[b.key]) load.read += b.ids.length;
      else {
        left += 1;
        if (failed.includes(b.key)) load.missing += b.ids.length;
        else load.done = false;
      }
    }
    if (!left) load.weeks += 1;
  }
  return load;
};
