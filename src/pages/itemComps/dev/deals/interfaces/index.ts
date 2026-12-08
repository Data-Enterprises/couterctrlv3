// Interfaces
import type { Side } from "../../../../../components-dev/compare/interfaces";
import type { DayRange, Sum } from "../../interfaces";
import type { PriceKind } from "../../utils/priceTypes";

/** One price an item sold at, with the ones close to it, in every store that charged them, or the small ones together. */
export interface DealPrice extends Sum {
  key: string;
  /** The one that sold most. Null for the small prices together, whose `type` says how many there are. */
  price: number | null;
  low: number;
  high: number;
  /** How many prices are in it. */
  count: number;
  type: string;
  kind: PriceKind;
  /** Percent under the regular price where each unit sold, or null when that isn't known. */
  off: number | null;
  /** Profit on one unit, before vendor funding, or null with no cost. */
  each: number | null;
}

/** One week of the open item. */
export interface DealWeek {
  days: DayRange;
  /** Units on deal, and the rest. */
  deal: number;
  rest: number;
  /** The average price paid, or null with no sales. */
  price: number | null;
}

/** The open item at one store, in the report's weeks. */
export interface DealStore {
  key: string;
  /** Units on deal, and the average price of them, null with none. */
  deal: number;
  price: number | null;
  /** Its regular price there, or null when that isn't known. */
  regular: number | null;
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
