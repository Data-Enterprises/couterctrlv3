// Interfaces
import type { CartSums } from "../../../../../interfaces/itemComps";

/** One list's carts at a deal price, or at the regular one. */
export interface CartGroup {
  key: string;
  sums: CartSums;
}
