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
  /** The usual week's rate, against its usual sales. */
  usualRate: number | null;
}

/** Who rang most of a type at a store, and their share of its dollars. */
export interface TopCashier {
  label: string;
  share: number;
}

/** One exception type, the open store against the counterpart. */
export interface TypeCompareRow {
  type: string;
  /** The type's measure: qty for a type with no dollars. */
  metric: LpMetric;
  here: TypeSide;
  theirs: TypeSide;
  /** This week here minus the counterpart's, on the type's measure; positive means more here. Null for a one-store type. */
  gap: number | null;
  /** Its transactions here minus the counterpart's. Null for a one-store type. */
  transGap: number | null;
  /** Set when only one of the two stores had the type this week. */
  only: "here" | "theirs" | null;
}
