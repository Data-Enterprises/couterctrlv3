// Interfaces
import type { Side } from "../../../../../components-dev/compare/interfaces";

/** A vendor over the report's weeks, for the store picked or the whole group. */
export interface VendorSums {
  key: string;
  name: string;
  sales: number;
  cogs: number;
  /** The lists it supplied in these weeks. */
  lists: Side[];
}
