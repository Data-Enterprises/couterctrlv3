// Utils
import { niceTicks } from "../../../../../components-dev/charts/utils";
import { amount } from "../../utils/format";
import { bucketOf, valueOf } from "../../utils/report";

// Interfaces
import type { Side } from "../../../../../components-dev/compare/interfaces";
import type { CompMetric } from "../../../../../interfaces/itemComps";
import type { Bucket, CompItem } from "../../interfaces";
import type { ChartPlot } from "../interfaces";

/** The steps between the two periods, in order. */
export const STEPS: { key: Bucket; label: string }[] = [
  { key: "more", label: "Selling more" },
  { key: "less", label: "Selling less" },
  { key: "new", label: "New" },
  { key: "stopped", label: "Stopped" },
];

/** A list's line and dots in the week chart. */
export const SIDE_LINE: Record<Side, string> = { A: "stroke-brand_navy fill-brand_navy", B: "stroke-compare_b fill-compare_b" };

/** A row of What moved: the step, then each list. */
export const MOVE_COLS = "grid grid-cols-[minmax(0,1fr)_80px_80px] gap-2.5 items-center px-3.5";

/** An item row: its list, name over UPC, these weeks, before, change. */
export const ITEM_COLS = "grid grid-cols-[14px_minmax(0,1fr)_86px_94px_78px] gap-2.5 items-center px-2";

/** What each step did to a list. Together they are its whole change since the weeks before. */
export const stepsOf = (items: CompItem[], side: Side, metric: CompMetric): Record<Bucket, number> => {
  const steps: Record<Bucket, number> = { more: 0, less: 0, new: 0, stopped: 0 };
  for (const i of items) {
    const bucket = bucketOf(i, metric);
    if (i.side !== side || !bucket) continue;
    steps[bucket] += valueOf(i.sums.now, metric) - valueOf(i.sums.prior, metric);
  }
  return steps;
};

/** A bucket's items from both lists, biggest change first. */
export const bucketItems = (items: CompItem[], bucket: Bucket, metric: CompMetric): CompItem[] => {
  const size = (i: CompItem) => Math.abs(valueOf(i.sums.now, metric) - valueOf(i.sums.prior, metric));
  return items.filter((i) => bucketOf(i, metric) === bucket).sort((a, b) => size(b) - size(a));
};

/** The week chart's drawing, in viewBox units: the plot's edges, with room on the right for the lists' names. */
export const CHART = { w: 302, h: 150, left: 42, right: 226, top: 12, bottom: 122 };

/** Closer than this, the two lists' labels at the ends of the lines would overlap. */
const LABEL_GAP = 30;

/**
 * Where everything in the week chart goes, both lists on one scale. It isn't drawn
 * from $0: a week's change would be too small to see, and the lines say the range.
 */
export const chartOf = (weeks: Record<Side, number[]>): ChartPlot => {
  const values = [...weeks.A, ...weeks.B];
  const low = Math.min(...values);
  const high = Math.max(...values);
  const pad = Math.max((high - low) * 0.12, Math.abs(high) * 0.03, 1);
  const y = (v: number) => CHART.bottom - ((v - (low - pad)) / (high - low + pad * 2)) * (CHART.bottom - CHART.top);
  const x = (i: number) => CHART.left + 14 + (i * (CHART.right - CHART.left - 14)) / Math.max(1, weeks.A.length - 1);
  const a = y(weeks.A[weeks.A.length - 1]);
  const b = y(weeks.B[weeks.B.length - 1]);
  // The lower label stays clear of the dates, and the upper one clear of it.
  const lower = Math.min(Math.max(a, b) + Math.max(0, LABEL_GAP - Math.abs(a - b)) / 2, CHART.bottom - 10);
  const upper = Math.min(a, b, lower - LABEL_GAP);
  // Too few round figures in the range and niceTicks gives its two ends instead, so ask for closer ones.
  const few = niceTicks(low - pad, high + pad, 4);
  const ticks = few[0] === low - pad ? niceTicks(low - pad, high + pad, 6) : few;
  return {
    x: weeks.A.map((_, i) => x(i)),
    y: { A: weeks.A.map(y), B: weeks.B.map(y) },
    ticks: ticks.map((value) => ({ value, y: y(value) })),
    ends: a > b ? { A: lower, B: upper } : { A: upper, B: lower },
  };
};

/** "$24k", "$2.5k", "900". */
export const shortAmount = (v: number, metric: CompMetric) =>
  Math.abs(v) >= 1000 ? `${amount(0, metric).replace("0", "")}${Number((v / 1000).toFixed(1))}k` : amount(v, metric);
