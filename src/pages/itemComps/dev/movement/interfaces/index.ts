// Interfaces
import type { Bucket } from "../../interfaces";

/** How a list got from the weeks before to these weeks. `prior` plus the four steps is `now`. */
export interface BridgeSums {
  prior: number;
  now: number;
  steps: Record<Bucket, number>;
}

/** The bottom and top of both charts. */
export interface BridgeScale {
  lo: number;
  hi: number;
}

/** One bar of a chart, placed in percent of its height. */
export interface BridgeBar {
  key: Bucket | "prior" | "now";
  /** The step a click opens; null for the two totals. */
  step: Bucket | null;
  label: string;
  value: number;
  bottom: number;
  height: number;
}
