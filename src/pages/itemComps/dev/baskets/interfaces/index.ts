// Interfaces
import type { CartSums } from "../../../../../interfaces/itemComps";

/** One list's carts at a deal price, or at the regular one. */
export interface CartGroup {
  key: string;
  label: string;
  /** Its column's colour. */
  fill: string;
  sums: CartSums;
}
