// Interfaces
import type { CartSums } from "../../../../../interfaces/itemComps";
import type { BasketSums, Change } from "../../interfaces";

/** One list's carts at a deal price, or at the regular one. */
export interface CartGroup {
  key: string;
  label: string;
  /** Its column's colour. */
  fill: string;
  sums: CartSums;
}

export type MeasureKey = "spend" | "items" | "small";

/** Something measured on a set of carts. */
export interface CartMeasure {
  key: MeasureKey;
  label: string;
  sub: string;
  /** Null with no carts to measure. */
  of: (sums: CartSums) => number | null;
  show: (v: number) => string;
  /** Deal carts less regular ones. */
  gap: (v: number) => Change;
}

/** One store's carts. */
export interface CartStore {
  key: string;
  sums: BasketSums;
}
