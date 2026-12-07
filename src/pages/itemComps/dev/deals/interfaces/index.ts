// Interfaces
import type { Side } from "../../../../../components-dev/compare/interfaces";
import type { Sum } from "../../interfaces";
import type { PriceKind } from "../../utils/priceTypes";

/** One price an item sold at. */
export interface DealPrice extends Sum {
  key: string;
  price: number;
  type: string;
  kind: PriceKind;
  /** Percent under the regular price where each unit sold, or null when that isn't known. */
  off: number | null;
}

/** An item and every price it sold at in the report's weeks, highest first. */
export interface DealItem extends Sum {
  code: string;
  name: string;
  side: Side;
  prices: DealPrice[];
  /** The regular price most of its units were up against, and the lowest and highest across stores. */
  regular: { price: number; low: number; high: number } | null;
  /** Recorded cost of one unit, or null with none. */
  cost: number | null;
  deal: Sum;
}
