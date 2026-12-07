// Interfaces
import type { ReactNode } from "react";

/** One of two compared lists. */
export type Side = "A" | "B";

/** One sortable column of the store picker: its key, its header and any classes the header adds. */
export interface ComparePickerColumn<C extends string> {
  col: C;
  label: string;
  className?: string;
}

/** One part of a compare pile bar: what it says, its share of the bar, its fill and text classes, and the
 *  smallest width it keeps so its words stay readable. The last part usually takes what is left. */
export interface PileSegment {
  key: string;
  label: ReactNode;
  /** 0 to 1. */
  share: number;
  /** Percent; ignored when the part grows. */
  minPct: number;
  /** Fill and text classes, written out whole. */
  tone: string;
  /** Takes the rest of the bar instead of its share. */
  grow?: boolean;
}

/** One check in a compare panel's "where it breaks down" row: what was checked, what it found, and whether it
 *  failed, passed or was never reached. */
export interface CompareGate {
  label: string;
  value: string;
  state: "pass" | "fail" | "skipped";
}
