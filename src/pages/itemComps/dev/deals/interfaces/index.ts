// Interfaces
import type { Side } from "../../../../../components-dev/compare/interfaces";
import type { Sum } from "../../interfaces";
import type { PriceKind } from "../../utils/priceTypes";

/** One price an item sold at, in every store that charged it, or the small ones together. */
export interface DealPrice extends Sum {
  key: string;
  /** Null for the small prices together, whose `type` says how many there are. */
  price: number | null;
  type: string;
  kind: PriceKind;
  /** Percent under the regular price where each unit sold, or null when that isn't known. */
  off: number | null;
}

/** An item and the prices it sold at in the report's weeks, highest first. Its totals are those prices', without returns. */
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
  /** How far under the regular price its deal units sold, in percent, or null when that isn't known. */
  dealOff: number | null;
  /** Units at prices that only came back, left out of the rest. */
  returned: number;
}
