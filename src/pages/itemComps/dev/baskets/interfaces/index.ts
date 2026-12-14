// Interfaces
import type { Side } from "../../../../../components-dev/compare/interfaces";
import type { CartSums } from "../../../../../interfaces/itemComps";
import type { Change, Moved } from "../../interfaces";

/** One list's carts at a deal price, or at the regular one. */
export interface CartGroup {
  key: string;
  sums: CartSums;
}

/** One set of a store's carts: its figure and its change on the weeks before. */
export interface StoreCell {
  key: string;
  value: string;
  change: Moved;
}

/** One list at a store: its deal over regular gap, then its deal and regular carts. */
export interface StoreSide {
  side: Side;
  gap: Change | null;
  deal: StoreCell;
  regular: StoreCell;
}
