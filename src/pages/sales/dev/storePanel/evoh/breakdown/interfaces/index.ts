// Interfaces
import type { EvohRow, EvohTally } from "../../interfaces";

/** One bar of a breakdown: some items, their value and how long the bar is. */
export interface BreakdownBar extends EvohTally {
  label: string;
  /** Percent of the longest bar. */
  width: number;
}

/** A sub dept's averages over what it has on hand. Pounds are their own line. */
export interface DeptAverage {
  dept: string;
  label: string;
  weighed: boolean;
  cost: number | null;
  price: number | null;
  count: number | null;
  value: number | null;
}

/** An item worth a look, and the few words that say why. */
export interface BreakdownItem {
  row: EvohRow;
  note: string;
  figure: string;
  red?: boolean;
}
