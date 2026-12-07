// Interfaces
import type { Bucket } from "../../interfaces";

/** The four steps between the weeks before and these weeks. */
export type Step = Exclude<Bucket, "lyOnly">;

/** How a list got from the weeks before to these weeks. `prior` plus the four steps is `now`. */
export interface BridgeSums {
  prior: number;
  now: number;
  steps: Record<Step, number>;
}

/** The bottom and top of both charts. */
export interface BridgeScale {
  lo: number;
  hi: number;
}

/** One bar of a chart, placed in percent of its height. */
export interface BridgeBar {
  key: Step | "prior" | "now";
  /** The step a click opens; null for the two totals. */
  step: Step | null;
  label: string;
  value: number;
  bottom: number;
  height: number;
}
