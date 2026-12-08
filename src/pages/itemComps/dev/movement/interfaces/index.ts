// Interfaces
import type { Side } from "../../../../../components-dev/compare/interfaces";

/** Where the week chart's parts go, in its own units. */
export interface ChartPlot {
  /** Each week, left to right. */
  x: number[];
  y: Record<Side, number[]>;
  ticks: { value: number; y: number }[];
  /** Each list's label, at the end of its line. */
  ends: Record<Side, number>;
}
