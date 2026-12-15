// API
import {
  BASKET_MAX_CODES,
  type BasketSearch,
  type ShopBaskets,
  type ShopBoughtWith,
} from "../../../../api/baskets";

// Utils
import { formatCurrency2 } from "../../../../utils";
import { SIDES } from ".";
import { changeIn, signed1 } from "./format";
import { changePct } from "./report";
import { storeKey } from "./rows";
import { WEEKS } from "./weeks";

// Interfaces
import type { Side } from "../../../../components-dev/compare/interfaces";
import type {
  AlongPart,
  CartPart,
  CartSums,
  CompSearch,
  ListCarts,
} from "../../../../interfaces/itemComps";
import type {
  BasketSums,
  ByPeriod,
  CartLoad,
  CartMeasure,
  Change,
  CompPeriods,
  DayRange,
  LoadState,
  Moved,
  PairCodes,
  StoreParts,
  WeekParts,
} from "../interfaces";

/** The fewest baskets an average is taken over: one basket is a figure, not an average. */
export const MIN_BASKETS = 2;

/** The fewest stores a whole group's average is taken over: one store's baskets are that store's, not the group's. */
export const MIN_STORES = 2;

const each = (total: (c: CartSums) => number) => (c: CartSums) =>
  c.carts >= MIN_BASKETS && (c.stores ?? MIN_STORES) >= MIN_STORES
    ? total(c) / c.carts
    : null;

/** A gap in dollars, with no direction when it rounds to nothing. */
const moneyGap = (v: number): Change => {
  const text = formatCurrency2(Math.abs(v));
  return text === formatCurrency2(0)
    ? { text, up: null }
    : { text: `${v > 0 ? "+" : "-"}${text}`, up: v > 0 };
};

/** A gap in points, with no colour: fewer small carts is neither good nor bad. */
const pointGap = (v: number): Change => ({
  text: `${signed1(v)} pts`,
  up: null,
});

/** What is measured on each set of carts, a slide each. */
export const MEASURES: CartMeasure[] = [
  {
    key: "spend",
    label: "Average spend",
    sub: "per basket",
    of: each((c) => c.spend),
    show: formatCurrency2,
    gap: moneyGap,
    move: (now, then) => {
      const pct = changePct(now, then);
      return pct === null ? null : changeIn(pct, "%");
    },
  },
  {
    key: "items",
    label: "Average items",
    sub: "per basket",
    of: each((c) => c.items),
    show: (v) => v.toFixed(1),
    gap: (v) => changeIn(v, ""),
    move: (now, then) => changeIn(now - then, ""),
  },
  {
    key: "small",
    label: "Small baskets",
    sub: "1 to 3 items",
    of: each((c) => c.small * 100),
    show: (v) => `${v.toFixed(1)}%`,
    gap: pointGap,
    move: (now, then) => pointGap(now - then),
  },
];

/** A measure as text, with a dash where there are no carts to work it out on. */
export const measured = (m: CartMeasure, sums: CartSums) => {
  const v = m.of(sums);
  return v === null ? "—" : m.show(v);
};

/** A measure's change on the weeks before, once they are in and both have carts. */
export const measureMoved = (
  m: CartMeasure,
  sums: ByPeriod<CartSums>,
  prior: LoadState,
): Moved => {
  if (prior !== "in") return prior === "loading" ? "loading" : undefined;
  const [now, then] = [m.of(sums.now), m.of(sums.prior)];
  return now === null || then === null
    ? undefined
    : (m.move(now, then) ?? undefined);
};

/** How far a list's deal carts are from its regular ones. Null unless it has both. */
export const dealGap = (
  m: CartMeasure,
  { deal, regular }: BasketSums[Side],
): Change | null => {
  const on = m.of(deal);
  const off = m.of(regular);
  return on === null || off === null ? null : m.gap(on - off);
};

/** The store or group, a week and the two lists, as the server takes them. */
export const basketSearch = (
  { group, id }: CompSearch,
  { start, end }: DayRange,
  { A, B }: PairCodes,
): BasketSearch => ({
  startDate: start,
  endDate: end,
  useGroups: group ? 1 : 0,
  singleStore: group ? 0 : 1,
  searchValue: id,
  list_a: [...A],
  list_b: [...B],
});

/** A week's carts as the server adds them up, a part for each shop. */
export const cartParts = (shops: ShopBaskets[]): CartPart[] => {
  const sums = (b: ShopBaskets["list_a"]["all"]): CartSums => ({
    carts: b.baskets,
    items: b.items,
    spend: b.spend,
    small: b.small,
  });
  const list = (l: ShopBaskets["list_a"]): ListCarts => ({
    all: sums(l.all),
    deal: sums(l.deal),
    regular: sums(l.regular),
  });
  return shops.map((s) => ({
    store: storeKey(s.storeid, s.store_number),
    A: list(s.list_a),
    B: list(s.list_b),
    both: s.both,
  }));
};

/** What else was in a week's carts, a part for each shop. */
export const alongParts = (shops: ShopBoughtWith[]): AlongPart[] =>
  shops.map((s) => ({
    store: storeKey(s.storeid, s.store_number),
    codes: s.codes,
    A: s.in_a,
    B: s.in_b,
  }));

const noCarts = (): CartSums => ({ carts: 0, items: 0, spend: 0, small: 0 });

/** Every part together. For a whole group, each set of carts also says how many stores had any. */
export const basketSums = (parts: CartPart[], group = false): BasketSums => {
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
  if (group)
    for (const side of SIDES)
      for (const kind of ["all", "deal", "regular"] as const)
        total[side][kind].stores = new Set(
          parts.filter((p) => p[side][kind].carts > 0).map((p) => p.store),
        ).size;
  return total;
};

/** Every cart once: one with both lists is in each one's count. */
export const cartCount = ({ A, B, both }: BasketSums) =>
  A.all.carts + B.all.carts - both;

/** Each week's parts, at the store picked or all of them. */
export const weekParts = (
  carts: Record<string, CartPart[]>,
  along: Record<string, AlongPart[]>,
  weeks: DayRange[],
  store: string | null,
): WeekParts[] => {
  const at = <P extends { store: string }>(parts: P[] | undefined) =>
    parts?.filter((p) => !store || p.store === store) ?? null;
  return weeks.map((days) => ({
    days,
    carts: at(carts[days.end]),
    along: at(along[days.end]),
  }));
};

/** Every store's own parts, added up, most carts first. */
export const storeParts = (weeks: WeekParts[]): StoreParts[] => {
  const byStore = new Map<string, Pick<StoreParts, "carts" | "along">>();
  const of = (store: string) => {
    const held = byStore.get(store) ?? { carts: [], along: [] };
    byStore.set(store, held);
    return held;
  };
  for (const { carts, along } of weeks) {
    for (const p of carts ?? []) of(p.store).carts.push(p);
    for (const p of along ?? []) of(p.store).along.push(p);
  }
  return [...byStore]
    .map(([key, own]) => ({ key, ...own, sums: basketSums(own.carts) }))
    .sort((a, b) => cartCount(b.sums) - cartCount(a.sums));
};

/** How a load by week stands. A period in `lost` can't be asked for, so it has failed unless it is held. */
export const cartLoad = (
  weeks: Record<string, unknown>,
  failed: string[],
  periods: CompPeriods,
  lost: ByPeriod<boolean>,
): CartLoad => {
  const held = (days: DayRange[]) => days.filter((d) => weeks[d.end]);
  const stateOf = (days: DayRange[], gone: boolean): LoadState =>
    held(days).length === days.length
      ? "in"
      : gone || days.some((d) => failed.includes(d.end))
        ? "failed"
        : "loading";
  const settledOf = (days: DayRange[], gone: boolean) =>
    gone || days.every((d) => weeks[d.end] || failed.includes(d.end));
  return {
    state: {
      now: stateOf(periods.now, lost.now),
      prior: stateOf(periods.prior, lost.prior),
    },
    held: held(periods.now).length,
    settled: {
      now: settledOf(periods.now, lost.now),
      prior: settledOf(periods.prior, lost.prior),
    },
  };
};

/** Why there are no baskets for lists this long. */
export const tooManyText = (codes: number) =>
  `Baskets takes up to ${BASKET_MAX_CODES.toLocaleString("en-US")} items in the two lists together. These have ${codes.toLocaleString("en-US")}.`;

/** What a retry would bring in. Null when that is the item sales, which say so themselves. */
export const cartNotice = (
  { now, prior }: ByPeriod<LoadState>,
  sales: ByPeriod<LoadState>,
) => {
  if (now === "failed")
    return sales.now === "failed"
      ? null
      : "Some of the basket weeks didn't load, so there are no basket totals yet.";
  return prior === "failed" && sales.prior !== "failed"
    ? `The prior ${WEEKS} weeks didn't load, so there is no change to show.`
    : null;
};
