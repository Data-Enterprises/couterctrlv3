// Interfaces
import type { Side } from "../../../../../components-dev/compare/interfaces";

/** What a row stands for: a vendor that delivers itself, the warehouse, or the sales with no vendor name. */
export type VendorKind = "direct" | "warehouse" | "none";

/** A vendor over the report's weeks, for the store picked or the whole group. */
export interface VendorSums {
  key: string;
  name: string;
  kind: VendorKind;
  sales: number;
  cogs: number;
  /** Its sales in the weeks before. */
  prior: number;
  /** The lists it supplied in these weeks. */
  lists: Side[];
}
