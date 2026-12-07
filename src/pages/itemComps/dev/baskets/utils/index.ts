// Utils
import { SIDE_FILL } from "../../../../../components-dev/compare/utils";
import { formatCurrency2 } from "../../../../../utils";
import { amount } from "../../utils/format";
import { SIDES } from "../../utils";

// Interfaces
import type { Side } from "../../../../../components-dev/compare/interfaces";
import type { CartSums } from "../../../../../interfaces/itemComps";
import type { BasketSums, Figure } from "../../interfaces";
import type { CartGroup, CartMeasure } from "../interfaces";

/** A row of the figures table. */
export const SPLIT_COLS = "grid grid-cols-[minmax(0,1.2fr)_repeat(4,minmax(0,1fr))] gap-3 items-center px-2";

/** Regular-price carts in a paler shade of their list's colour. */
const REGULAR_FILL: Record<Side, string> = { A: "bg-brand_navy/50", B: "bg-compare_b/50" };

/** The four sets of carts every chart and the table show, in order. */
export const cartGroups = (sums: BasketSums, names: Record<Side, string>): CartGroup[] =>
  SIDES.flatMap((side) => [
    { key: `${side}-deal`, label: `${names[side]} deal`, fill: SIDE_FILL[side], sums: sums[side].deal },
    { key: `${side}-regular`, label: `${names[side]} regular`, fill: REGULAR_FILL[side], sums: sums[side].regular },
  ]);

const each = (total: (c: CartSums) => number) => (c: CartSums) => (c.carts ? total(c) / c.carts : null);

const COUNT: CartMeasure = { title: "Carts", sub: "", of: (c) => c.carts, show: (v) => v.toLocaleString("en-US") };

/** What is charted about each set of carts. */
export const CHARTS: CartMeasure[] = [
  { title: "Average spend", sub: "per cart", of: each((c) => c.spend), show: formatCurrency2 },
  { title: "Average items", sub: "per cart", of: each((c) => c.items), show: (v) => v.toFixed(1) },
  { title: "Small carts", row: "Carts with 1 to 3 items", sub: "share with 1 to 3 items", of: each((c) => c.small * 100), show: (v) => `${v.toFixed(1)}%` },
];

/** The table's rows: how many carts, then the charts' own figures. */
export const ROWS: CartMeasure[] = [COUNT, ...CHARTS];

/** A measure as text, with a dash where there are no carts to work it out on. */
export const measured = (m: CartMeasure, sums: CartSums) => {
  const v = m.of(sums);
  return v === null ? "—" : m.show(v);
};

/** How much more, or less, a list's deal carts spend than its regular ones. */
const gapFigure = (side: Side, name: string, { deal, regular }: BasketSums[Side]): Figure => {
  const on = deal.carts ? deal.spend / deal.carts : null;
  const off = regular.carts ? regular.spend / regular.carts : null;
  const base = { key: `${side}-gap`, label: `${name} deal carts spend`, side, tip: "A cart with deal and regular items counts as a deal cart" };
  if (on === null || !off) return { ...base, value: "—", sub: on === null ? "No deal carts" : "No regular carts to compare with" };
  const gap = on - off;
  return {
    ...base,
    value: `${gap >= 0 ? "+" : "-"}${formatCurrency2(Math.abs(gap))}`,
    sub: `${Math.abs(Math.round((gap / off) * 100))}% ${gap >= 0 ? "more" : "less"} than ${name} regular carts`,
  };
};

/** The four figures: each list's carts, then what a deal did to their spend. */
export const basketFigures = (sums: BasketSums, names: Record<Side, string>): Figure[] => [
  ...SIDES.map((side): Figure => {
    const { all, deal } = sums[side];
    return {
      key: side,
      label: `${names[side]} carts`,
      side,
      value: amount(all.carts, "qty"),
      sub: all.carts ? `${Math.round((deal.carts / all.carts) * 100)}% on deal | ${formatCurrency2(all.spend / all.carts)} average` : "None in these receipts",
    };
  }),
  ...SIDES.map((side) => gapFigure(side, names[side], sums[side])),
];
