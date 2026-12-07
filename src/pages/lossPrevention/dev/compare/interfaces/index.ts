// Interfaces
import type { Grade } from "../../interfaces";

/** One store on the Compare tab: this week against its own usual, its exception rate, its three weeks, and its gaps to the open store. */
export interface CompareRow {
  key: string;
  label: string;
  /** This week in the page's measure. */
  now: number;
  /** Percent against its own usual; null with no usual week. */
  pct: number | null;
  grade: Grade;
  rate: number | null;
  /** Two weeks ago, last week, this week; null until the day reads land. */
  trend: [number, number, number] | null;
  /** The open store's change minus this one's, in points; positive means the open store drifted further. */
  gap: number | null;
  /** The open store's rate minus this one's. */
  rateGap: number | null;
}

/** The Compare tab's sortable columns. */
export type CompareCol = "now" | "pct" | "rate" | "trend" | "gap" | "rateGap";
