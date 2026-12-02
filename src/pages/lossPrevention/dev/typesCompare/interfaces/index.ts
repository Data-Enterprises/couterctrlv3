// Interfaces
import type { LpMetric } from "../../../../../features/dev/devLossPreventionSlice";
import type { Grade, LineTotals } from "../../interfaces";

/** One store's side of a type: this week, its usual, the change and its grade, and its exception rate. */
export interface TypeSide {
  totals: LineTotals | null;
  usual: LineTotals | null;
  now: number;
  usualNow: number | null;
  pct: number | null;
  grade: Grade;
  rate: number | null;
}

/** Who rang most of a type at a store, and their share of its dollars. */
export interface TopCashier {
  label: string;
  share: number;
}

/** One side of a butterfly row: its bar as a share of the pair's larger side, its text, and its fill. */
export interface ButterflySide {
  share: number;
  text: string;
  tone: string;
}

/** One exception type, the open store against the counterpart. */
export interface TypeCompareRow {
  type: string;
  /** The type's measure: qty for a type with no dollars. */
  metric: LpMetric;
  here: TypeSide;
  theirs: TypeSide;
  /** The open store's change minus the counterpart's, in points; positive means it drifted further here. */
  gap: number | null;
  /** Set when only one of the two stores had the type this week. */
  only: "here" | "theirs" | null;
}
