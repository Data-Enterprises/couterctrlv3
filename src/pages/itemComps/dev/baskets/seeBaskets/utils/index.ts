// Interfaces
import type { TransactionListItem } from "../../../../../../interfaces";
import type { CompSearch } from "../../../../../../interfaces/itemComps";
import type {
  BasketFilter,
  BasketKind,
  BasketScope,
  SeenBasket,
} from "../interfaces";

/** The price types a deal rings as; any other is neither deal nor regular. Matches /baskets/comparison. */
const DEAL_TYPES = [
  "sale",
  "tpr",
  "stor",
  "managers special",
  "sale override",
];

/** A basket row: date, price, register and sale, items, then what it came to. */
export const BASKET_COLS =
  "grid grid-cols-[48px_56px_minmax(0,1fr)_44px_76px] gap-2.5 items-center";

/** The window's chips, in order. */
export const BASKET_FILTERS: { key: BasketFilter; label: string }[] = [
  { key: "all", label: "All" },
  { key: "deal", label: "Deal" },
  { key: "regular", label: "Regular" },
];

/** What a basket row calls its price. */
export const KIND_LABEL: Record<BasketKind, string> = {
  deal: "Deal",
  regular: "Reg",
  other: "Other",
};

/** A line's items: its qty, or one for a weighed line rung with none. */
const itemsOf = (l: TransactionListItem) =>
  (l.qty ?? 0) !== 0 ? (l.qty ?? 0) : Math.sign(l.weight ?? 0);

/** What a line came to before tax. The lines arrive with tax added. */
const spendOf = (l: TransactionListItem) =>
  l.total_sales - (l.total_rounded_tax ?? 0);

/** What a line's price is per: pounds when weighed, else each. */
const unitsOf = (l: TransactionListItem) =>
  (l.weight ?? 0) > 0 ? (l.weight ?? 0) : (l.qty ?? 0);

/** Deal, regular or neither, by the basket figures' rule: a deal that rang within 2 cents of the regular price took nothing off. */
export const lineKind = (
  l: TransactionListItem,
  prices: Record<string, number>,
): BasketKind => {
  const type = (l.price_type ?? "").trim().toLowerCase();
  if (type === "reg" || type === "regular") return "regular";
  if (!DEAL_TYPES.includes(type)) return "other";
  const regular = prices[`${l.storeid}|${l.store_number}|${l.product_code}`];
  const each = spendOf(l) / (unitsOf(l) || 1);
  return regular && each >= regular - 0.02 - 1e-9 ? "regular" : "deal";
};

/** The store the window looks at: the one picked, or the store searched. A group with none picked has no baskets to list. */
export const basketScope = (
  searched: CompSearch | null,
  store: string | null,
): BasketScope | null => {
  if (store) {
    const [id, number] = store.split("|");
    return { storeid: Number(id), storeNumber: number };
  }
  return searched && !searched.group
    ? { storeid: searched.id, storeNumber: null }
    : null;
};

/** The baskets in these lines that bought the list, biggest first. A line with no code is a payment, not an item. */
export const seenBaskets = (
  lines: TransactionListItem[],
  codes: Set<string>,
  prices: Record<string, number>,
  storeNumber: string | null,
): SeenBasket[] => {
  const bySale = new Map<string, TransactionListItem[]>();
  for (const l of lines) {
    if (storeNumber !== null && l.store_number !== storeNumber) continue;
    if (!(l.product_code ?? "").trim()) continue;
    const held = bySale.get(l.sale_id) ?? [];
    held.push(l);
    bySale.set(l.sale_id, held);
  }
  return [...bySale]
    .flatMap(([id, own]): SeenBasket[] => {
      const kinds = own
        .filter((l) => codes.has(l.product_code) && itemsOf(l) > 0)
        .map((l) => lineKind(l, prices));
      if (!kinds.length) return [];
      const sorted = [...own].sort((a, b) => a.line_number - b.line_number);
      return [
        {
          id,
          date: sorted[0].sale_date,
          terminal: sorted[0].terminal,
          saleId: id.split("-")[1] ?? id,
          kind: kinds.includes("deal")
            ? "deal"
            : kinds.includes("regular")
              ? "regular"
              : "other",
          items: own.reduce((n, l) => n + itemsOf(l), 0),
          spend: own.reduce((n, l) => n + spendOf(l), 0),
          lines: sorted,
        },
      ];
    })
    .sort((a, b) => b.spend - a.spend);
};

/** How many baskets each chip holds. */
export const basketCounts = (
  baskets: SeenBasket[],
): Record<BasketFilter, number> => ({
  all: baskets.length,
  deal: baskets.filter((b) => b.kind === "deal").length,
  regular: baskets.filter((b) => b.kind === "regular").length,
});

/** The receipt lines to draw: the list's only, when asked, and those whose code or description holds the search. */
export const lineShown =
  (find: string, listOnly: boolean, codes: Set<string>) =>
  (l: TransactionListItem) => {
    if (listOnly && !codes.has(l.product_code)) return false;
    const words = find.trim().toLowerCase();
    return (
      !words ||
      (l.product_code ?? "").toLowerCase().includes(words) ||
      (l.product_description ?? "").toLowerCase().includes(words)
    );
  };

/** How many of a basket's lines are the list's. */
export const listLines = (lines: TransactionListItem[], codes: Set<string>) =>
  lines.filter((l) => codes.has(l.product_code)).length;

/** "2026-12-06" as "12/06". */
export const shortDate = (iso: string) =>
  `${iso.slice(5, 7)}/${iso.slice(8, 10)}`;
