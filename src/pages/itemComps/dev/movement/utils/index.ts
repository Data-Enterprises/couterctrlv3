// Utils
import { niceTicks } from "../../../../../components-dev/charts/utils";
import { amount } from "../../utils/format";
import { bucketOf, valueOf } from "../../utils/report";

// Interfaces
import type { Side } from "../../../../../components-dev/compare/interfaces";
import type { CompMetric } from "../../../../../interfaces/itemComps";
import type { Bucket, CompItem } from "../../interfaces";
import type { BridgeSums, ChartPlot } from "../interfaces";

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
export const MOVE_COLS = "grid grid-cols-[minmax(146px,1fr)_minmax(0,1.3fr)_minmax(0,1.3fr)] gap-3 items-center px-3.5";

/** An item row: its list, name, UPC, these weeks, before, change. */
export const ITEM_COLS = "grid grid-cols-[14px_minmax(0,1fr)_110px_96px_100px_90px] gap-3 items-center px-2";

/** A list's steps from the weeks before to these weeks. */
export const bridgeOf = (items: CompItem[], side: Side, metric: CompMetric): BridgeSums => {
  const b: BridgeSums = { prior: 0, now: 0, steps: { more: 0, less: 0, new: 0, stopped: 0 } };
  for (const i of items) {
    const bucket = bucketOf(i, metric);
    if (i.side !== side || !bucket) continue;
    const now = valueOf(i.sums.now, metric);
    const prior = valueOf(i.sums.prior, metric);
    b.now += now;
    b.prior += prior;
    b.steps[bucket] += now - prior;
  }
  return b;
};

/** A step's bar as a share of half its track, on one scale for both lists. */
export const stepWidth = (value: number, bridges: BridgeSums[]) =>
  (Math.abs(value) / Math.max(1, ...bridges.flatMap((b) => Object.values(b.steps).map(Math.abs)))) * 100;

/** A bucket's items from both lists, biggest change first. */
export const bucketItems = (items: CompItem[], bucket: Bucket, metric: CompMetric): CompItem[] => {
  const size = (i: CompItem) => Math.abs(valueOf(i.sums.now, metric) - valueOf(i.sums.prior, metric));
  return items.filter((i) => bucketOf(i, metric) === bucket).sort((a, b) => size(b) - size(a));
};

/** The week chart's drawing, in viewBox units: the plot's edges, with room on the right for the lists' names. */
export const CHART = { w: 440, h: 244, left: 62, right: 350, top: 18, bottom: 206 };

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
  const ends = { A: y(weeks.A[weeks.A.length - 1]), B: y(weeks.B[weeks.B.length - 1]) };
  const short = LABEL_GAP - Math.abs(ends.A - ends.B);
  if (short > 0) {
    const down = ends.A > ends.B ? 1 : -1;
    ends.A += (short / 2) * down;
    ends.B -= (short / 2) * down;
  }
  return {
    x: weeks.A.map((_, i) => x(i)),
    y: { A: weeks.A.map(y), B: weeks.B.map(y) },
    ticks: niceTicks(low - pad, high + pad, 5).map((value) => ({ value, y: y(value) })),
    ends,
  };
};

/** "$24k", "$2.5k", "900". */
export const shortAmount = (v: number, metric: CompMetric) =>
  Math.abs(v) >= 1000 ? `${amount(0, metric).replace("0", "")}${Number((v / 1000).toFixed(1))}k` : amount(v, metric);
