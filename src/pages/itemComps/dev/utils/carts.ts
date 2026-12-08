// Utils
import { formatCurrency2 } from "../../../../utils";
import { changeIn, signed1 } from "./format";

// Interfaces
import type { Side } from "../../../../components-dev/compare/interfaces";
import type { CartSums } from "../../../../interfaces/itemComps";
import type { BasketSums, CartMeasure, Change } from "../interfaces";

const each = (total: (c: CartSums) => number) => (c: CartSums) =>
  c.carts ? total(c) / c.carts : null;

/** A gap in dollars, with no direction when it rounds to nothing. */
const moneyGap = (v: number): Change => {
  const text = formatCurrency2(Math.abs(v));
  return text === formatCurrency2(0)
    ? { text, up: null }
    : { text: `${v > 0 ? "+" : "-"}${text}`, up: v > 0 };
};

/** What is measured on each set of carts, a slide each. Fewer small carts is neither good nor bad, so its gap has no colour. */
export const MEASURES: CartMeasure[] = [
  {
    key: "spend",
    label: "Average spend",
    sub: "per basket",
    of: each((c) => c.spend),
    show: formatCurrency2,
    gap: moneyGap,
  },
  {
    key: "items",
    label: "Average items",
    sub: "per basket",
    of: each((c) => c.items),
    show: (v) => v.toFixed(1),
    gap: (v) => changeIn(v, ""),
  },
  {
    key: "small",
    label: "Small baskets",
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
export const dealGap = (
  m: CartMeasure,
  { deal, regular }: BasketSums[Side],
): Change | null => {
  const on = m.of(deal);
  const off = m.of(regular);
  return on === null || off === null ? null : m.gap(on - off);
};
