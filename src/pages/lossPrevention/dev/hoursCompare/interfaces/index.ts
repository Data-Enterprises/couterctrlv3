// Interfaces
import type { Grade } from "../../interfaces";

/** One store's side of an hour: its exceptions and usual, the change and grade, transactions, and its share of its own week. */
export interface HourSide {
  now: number;
  /** Null when the store has no usual weeks to compare with. */
  usual: number | null;
  pct: number | null;
  grade: Grade;
  trans: number;
  /** Percent of the store's week, and of its usual week. */
  share: number;
  usualShare: number | null;
}

/** One hour, the open store against the counterpart. */
export interface HourPair {
  hour: number;
  label: string;
  here: HourSide;
  theirs: HourSide;
}

/** What the chart's bars measure: each store's totals, or each hour as a share of that store's week. */
export type HourMode = "totals" | "share";
