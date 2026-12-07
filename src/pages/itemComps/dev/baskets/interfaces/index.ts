// Interfaces
import type { CartSums } from "../../../../../interfaces/itemComps";

/** One list's carts at a deal price, or at the regular one. */
export interface CartGroup {
  key: string;
  label: string;
  /** Its bar and legend colour. */
  fill: string;
  sums: CartSums;
}

/** Something measured on a set of carts. */
export interface CartMeasure {
  title: string;
  /** Its name in the table, where the chart's needs its subtitle. */
  row?: string;
  sub: string;
  /** Null with no carts to measure. */
  of: (sums: CartSums) => number | null;
  show: (v: number) => string;
}
