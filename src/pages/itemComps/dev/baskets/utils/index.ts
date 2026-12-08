// Utils
import { SIDE_FILL } from "../../../../../components-dev/compare/utils";
import { formatCurrency2 } from "../../../../../utils";
import { SIDES } from "../../utils";
import { amount, changeIn, signed1 } from "../../utils/format";
import { basketSums, partsOf, receiptLoad } from "../../utils/receipts";

// Interfaces
import type { Side } from "../../../../../components-dev/compare/interfaces";
import type { CartPart, CartSums, ReceiptBatch } from "../../../../../interfaces/itemComps";
import type { BasketSums, Change, DayRange, Figure, WeekPair } from "../../interfaces";
import type { CartGroup, CartMeasure, CartStore } from "../interfaces";

/** A store row: its name, then the four sets of carts. */
export const STORE_COLS = "grid grid-cols-[minmax(0,1.4fr)_repeat(4,minmax(0,1fr))] gap-3 items-center px-2";

/** Regular-price carts in a paler shade of their list's colour. */
const REGULAR_FILL: Record<Side, string> = { A: "bg-brand_navy/50", B: "bg-compare_b/50" };

/** The four sets of carts, in the order they are drawn. */
export const cartGroups = (sums: BasketSums, names: Record<Side, string>): CartGroup[] =>
  SIDES.flatMap((side) => [
    { key: `${side}-deal`, label: `${names[side]} deal`, fill: SIDE_FILL[side], sums: sums[side].deal },
    { key: `${side}-regular`, label: `${names[side]} regular`, fill: REGULAR_FILL[side], sums: sums[side].regular },
  ]);

const each = (total: (c: CartSums) => number) => (c: CartSums) => (c.carts ? total(c) / c.carts : null);

/** A gap in dollars, with no direction when it rounds to nothing. */
const moneyGap = (v: number): Change => {
  const text = formatCurrency2(Math.abs(v));
  return text === formatCurrency2(0) ? { text, up: null } : { text: `${v > 0 ? "+" : "-"}${text}`, up: v > 0 };
};

/** What is measured on each set of carts, a slide each. Fewer small carts is neither good nor bad, so its gap has no colour. */
export const MEASURES: CartMeasure[] = [
  { key: "spend", label: "Average spend", sub: "per cart", of: each((c) => c.spend), show: formatCurrency2, gap: moneyGap },
  { key: "items", label: "Average items", sub: "per cart", of: each((c) => c.items), show: (v) => v.toFixed(1), gap: (v) => changeIn(v, "") },
  {
    key: "small",
    label: "Small carts",
    sub: "1 to 3 items",
    of: each((c) => c.small * 100),
    show: (v) => `${v.toFixed(1)}%`,
    gap: (v) => ({ text: `${signed1(v)} pts`, up: null }),
  },
];

/** A measure as text, with a dash where there are no carts to work it out on. */
export const measured = (m: CartMeasure, sums: CartSums) => {
  const v = m.of(sums);
  return v === null ? "—" : m.show(v);
};

/** How far a list's deal carts are from its regular ones. Null unless it has both. */
export const dealGap = (m: CartMeasure, { deal, regular }: BasketSums[Side]): Change | null => {
  const on = m.of(deal);
  const off = m.of(regular);
  return on === null || off === null ? null : m.gap(on - off);
};

/** Each list's carts and how many had it on deal, then the carts that had both. */
export const basketFigures = (sums: BasketSums, names: Record<Side, string>): Figure[] => {
  // A cart with both lists is in each one's count.
  const carts = sums.A.all.carts + sums.B.all.carts - sums.both;
  return [
    ...SIDES.flatMap((side): Figure[] => {
      const { all, deal } = sums[side];
      return [
        {
          key: side,
          label: `${names[side]} carts`,
          side,
          value: amount(all.carts, "qty"),
          sub: all.carts ? `${formatCurrency2(all.spend / all.carts)} average` : "None in these receipts",
        },
        {
          key: `${side}-deal`,
          label: `${names[side]} on deal`,
          side,
          value: all.carts ? `${Math.round((deal.carts / all.carts) * 100)}%` : "—",
          sub: `${amount(deal.carts, "qty")} carts`,
          tip: "A cart with deal and regular items counts as a deal cart",
        },
      ];
    }),
    {
      key: "both",
      label: "Had both",
      value: amount(sums.both, "qty"),
      sub: carts ? `${((sums.both / carts) * 100).toFixed(1)}% of carts` : "—",
    },
  ];
};

/** Each week's carts. A week still being read has none yet, so part of one never reads as a slow week. */
export const cartWeeks = (
  plan: Record<string, ReceiptBatch[]>,
  parts: Record<string, CartPart[]>,
  failed: string[],
  now: DayRange[],
  store: string | null,
): WeekPair[] =>
  now.map((days) => {
    const load = receiptLoad(plan, parts, failed, [days]);
    if (!load.done || load.lostWeek) return { days, values: { A: null, B: null } };
    const sums = basketSums(partsOf(plan, parts, [days], store));
    return { days, values: { A: sums.A.all.carts, B: sums.B.all.carts } };
  });

/** Every store's carts, most carts first. */
export const cartStores = (parts: CartPart[]): CartStore[] => {
  const byStore = new Map<string, CartPart[]>();
  for (const p of parts) {
    const held = byStore.get(p.store);
    if (held) held.push(p);
    else byStore.set(p.store, [p]);
  }
  const count = ({ sums }: CartStore) => sums.A.all.carts + sums.B.all.carts - sums.both;
  return [...byStore].map(([key, own]) => ({ key, sums: basketSums(own) })).sort((a, b) => count(b) - count(a));
};
