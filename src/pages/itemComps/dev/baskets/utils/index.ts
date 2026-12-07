// Utils
import { formatCurrency2 } from "../../../../../utils";

// Interfaces
import type { CartSums } from "../../../../../interfaces/itemComps";

/** A row of the deal and regular table. */
export const SPLIT_COLS = "grid grid-cols-[minmax(0,1.2fr)_repeat(4,minmax(0,1fr))] gap-2.5 items-center px-2";

/** The four things said about a set of carts. */
export const CART_FIGURES: { label: string; of: (c: CartSums) => string }[] = [
  { label: "Carts", of: (c) => c.carts.toLocaleString("en-US") },
  { label: "Average items", of: (c) => (c.carts ? (c.items / c.carts).toFixed(1) : "—") },
  { label: "Average spend", of: (c) => (c.carts ? formatCurrency2(c.spend / c.carts) : "—") },
  { label: "1 to 3 items", of: (c) => (c.carts ? `${((c.small / c.carts) * 100).toFixed(1)}%` : "—") },
];
