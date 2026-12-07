/** A run of days, both ends included, as yyyy-mm-dd. */
export interface DayRange {
  start: string;
  end: string;
}

/** The report's weeks, the same number before them, and the same weeks last year. Oldest first. */
export interface CompPeriods {
  now: DayRange[];
  prior: DayRange[];
  ly: DayRange[];
}

/** Which of the three periods a figure is from. */
export type Period = keyof CompPeriods;

/** The codes being compared. One in both lists is A's. */
export interface PairCodes {
  A: Set<string>;
  B: Set<string>;
  /** How many of B's items A took. */
  shared: number;
}
