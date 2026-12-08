// Interfaces
import type { DayRange } from "../../interfaces";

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
