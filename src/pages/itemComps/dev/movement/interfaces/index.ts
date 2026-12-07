// Interfaces
import type { Side } from "../../../../../components-dev/compare/interfaces";
import type { Bucket } from "../../interfaces";

/** How a list got from the weeks before to these weeks. `prior` plus the four steps is `now`. */
export interface BridgeSums {
  prior: number;
  now: number;
  steps: Record<Bucket, number>;
}

/** Where the week chart's parts go, in its own units. */
export interface ChartPlot {
  /** Each week, left to right. */
  x: number[];
  y: Record<Side, number[]>;
  ticks: { value: number; y: number }[];
  /** Each list's label, at the end of its line. */
  ends: Record<Side, number>;
}
