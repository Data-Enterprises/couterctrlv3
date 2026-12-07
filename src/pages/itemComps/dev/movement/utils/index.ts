// Utils
import { plural } from "../../utils/lists";
import { bucketOf, valueOf } from "../../utils/report";

// Interfaces
import type { Side } from "../../../../../components-dev/compare/interfaces";
import type { CompMetric } from "../../../../../interfaces/itemComps";
import type { Bucket, CompItem } from "../../interfaces";
import type { BridgeBar, BridgeScale, BridgeSums, Step } from "../interfaces";

/** The carousel's tabs, in order. */
export const BUCKETS: { key: Bucket; tab: string }[] = [
  { key: "more", tab: "More" },
  { key: "less", tab: "Less" },
  { key: "new", tab: "New" },
  { key: "stopped", tab: "Stopped" },
  { key: "lyOnly", tab: "Last year" },
];

const STEPS: { key: Step; label: string }[] = [
  { key: "more", label: "Selling more" },
  { key: "less", label: "Selling less" },
  { key: "new", label: "New" },
  { key: "stopped", label: "Stopped" },
];

/** An item row: its list, name, UPC, these weeks, before, change. */
export const ITEM_COLS = "grid grid-cols-[18px_minmax(0,1fr)_110px_90px_90px_84px] gap-2.5 items-center px-2";

/** The rule under a list's name, in its colour. */
export const SIDE_RULE: Record<Side, string> = { A: "border-brand_navy", B: "border-compare_b" };

/** The week cards' columns. */
export const WEEK_COLS: Record<4 | 6, string> = { 4: "grid-cols-4", 6: "grid-cols-6" };

/** A list's steps from the weeks before to these weeks. */
export const bridgeOf = (items: CompItem[], side: Side, metric: CompMetric): BridgeSums => {
  const b: BridgeSums = { prior: 0, now: 0, steps: { more: 0, less: 0, new: 0, stopped: 0 } };
  for (const i of items) {
    const bucket = bucketOf(i, metric);
    if (i.side !== side || !bucket || bucket === "lyOnly") continue;
    const now = valueOf(i.sums.now, metric);
    const prior = valueOf(i.sums.prior, metric);
    b.now += now;
    b.prior += prior;
    b.steps[bucket] += now - prior;
  }
  return b;
};

/** Where the running total stands after each step. */
const heights = (b: BridgeSums) => {
  const at = [b.prior];
  for (const s of STEPS) at.push(at[at.length - 1] + b.steps[s.key]);
  return at;
};

/**
 * One scale for both charts. It starts near the smallest total, not at $0: the
 * steps are a few percent of the totals and would be slivers otherwise. The
 * chart says where its bars start.
 */
export const bridgeScale = (bridges: BridgeSums[]): BridgeScale => {
  const points = bridges.filter((b) => b.prior || b.now).flatMap(heights);
  if (!points.length) return { lo: 0, hi: 1 };
  const top = Math.max(...points);
  const low = Math.min(...points);
  const span = Math.max(top - low, Math.abs(top) * 0.05, 1);
  const unit = 10 ** Math.floor(Math.log10(span));
  const lo = low < 0 ? low : Math.max(0, Math.floor((low - span * 0.9) / unit) * unit);
  return { lo, hi: top + span * 0.36 };
};

/** A list's six bars: the weeks before, the four steps, these weeks. */
export const bridgeBars = (b: BridgeSums, { lo, hi }: BridgeScale, weeks: number): BridgeBar[] => {
  const y = (v: number) => ((v - lo) / (hi - lo)) * 100;
  const bar = (key: BridgeBar["key"], step: Step | null, label: string, value: number, from: number, to: number): BridgeBar => ({
    key,
    step,
    label,
    value,
    bottom: y(Math.min(from, to)),
    height: Math.max(1.5, Math.abs(y(to) - y(from))),
  });
  const at = heights(b);
  return [
    bar("prior", null, `Prior ${weeks} weeks`, b.prior, lo, b.prior),
    ...STEPS.map((s, i) => bar(s.key, s.key, s.label, b.steps[s.key], at[i], at[i + 1])),
    bar("now", null, `Last ${weeks} weeks`, b.now, lo, b.now),
  ];
};

/** What an item in a bucket was before: last year for one that only sold then. */
export const wasOf = (item: CompItem, bucket: Bucket, metric: CompMetric) =>
  valueOf(bucket === "lyOnly" ? item.sums.ly : item.sums.prior, metric);

/** A bucket's items from both lists, biggest change first. */
export const bucketItems = (items: CompItem[], bucket: Bucket, metric: CompMetric): CompItem[] => {
  const size = (i: CompItem) => Math.abs(valueOf(i.sums.now, metric) - wasOf(i, bucket, metric));
  return items.filter((i) => bucketOf(i, metric) === bucket).sort((a, b) => size(b) - size(a));
};

/** "38 items selling more than the 4 weeks before". */
export const bucketLine = (bucket: Bucket, count: number, weeks: number) => {
  const what: Record<Bucket, string> = {
    more: `selling more than the ${weeks} weeks before`,
    less: `selling less than the ${weeks} weeks before`,
    new: `new in the last ${weeks} weeks`,
    stopped: `that stopped selling in the last ${weeks} weeks`,
    lyOnly: "sold in these weeks last year and not now",
  };
  return `${count ? plural(count, "item") : "No items"} ${what[bucket]}`;
};
