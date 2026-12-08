// Utils
import { SIDE_FILL } from "../../../../../components-dev/compare/utils";
import { formatCurrency2 } from "../../../../../utils";
import { SIDES } from "../../utils";
import { amount } from "../../utils/format";
import { basketSums } from "../../utils/receipts";

// Interfaces
import type { Side } from "../../../../../components-dev/compare/interfaces";
import type { BasketSums, Figure, WeekPair, WeekParts } from "../../interfaces";
import type { CartGroup } from "../interfaces";

/** A store row: its name, then the four sets of carts. */
export const STORE_COLS =
  "grid grid-cols-[minmax(0,1.4fr)_repeat(4,minmax(0,1fr))] gap-3 items-center px-2";

/** Regular-price carts in a paler shade of their list's colour. */
const REGULAR_FILL: Record<Side, string> = {
  A: "bg-brand_navy/50",
  B: "bg-compare_b/50",
};

/** The four sets of carts, in the order they are drawn. */
export const cartGroups = (
  sums: BasketSums,
  names: Record<Side, string>,
): CartGroup[] =>
  SIDES.flatMap((side) => [
    {
      key: `${side}-deal`,
      label: `${names[side]} deal`,
      fill: SIDE_FILL[side],
      sums: sums[side].deal,
    },
    {
      key: `${side}-regular`,
      label: `${names[side]} regular`,
      fill: REGULAR_FILL[side],
      sums: sums[side].regular,
    },
  ]);

/** Each list's carts and how many had it on deal, then the carts that had both. */
export const basketFigures = (
  sums: BasketSums,
  names: Record<Side, string>,
): Figure[] => {
  // A cart with both lists is in each one's count.
  const carts = sums.A.all.carts + sums.B.all.carts - sums.both;
  return [
    ...SIDES.flatMap((side): Figure[] => {
      const { all, deal } = sums[side];
      return [
        {
          key: side,
          label: `${names[side]} baskets`,
          side,
          value: amount(all.carts, "qty"),
          sub: all.carts
            ? `${formatCurrency2(all.spend / all.carts)} average`
            : "None in these receipts",
        },
        {
          key: `${side}-deal`,
          label: `${names[side]} on deal`,
          side,
          value: all.carts
            ? `${Math.round((deal.carts / all.carts) * 100)}%`
            : "—",
          sub: `${amount(deal.carts, "qty")} baskets`,
          tip: "A basket with deal and regular items counts as a deal basket",
        },
      ];
    }),
    {
      key: "both",
      label: "Had both",
      value: amount(sums.both, "qty"),
      sub: carts
        ? `${((sums.both / carts) * 100).toFixed(1)}% of baskets`
        : "—",
    },
  ];
};

/** How many carts had each list, by week. */
export const cartWeeks = (weeks: WeekParts[]): WeekPair[] =>
  weeks.map(({ days, parts }) => {
    const sums = parts && basketSums(parts);
    return {
      days,
      values: { A: sums && sums.A.all.carts, B: sums && sums.B.all.carts },
    };
  });
