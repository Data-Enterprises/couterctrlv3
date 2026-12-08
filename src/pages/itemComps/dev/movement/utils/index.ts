// Utils
import { bucketOf, valueOf } from "../../utils/report";

// Interfaces
import type { Side } from "../../../../../components-dev/compare/interfaces";
import type { CompMetric } from "../../../../../interfaces/itemComps";
import type { Bucket, CompItem } from "../../interfaces";

/** The steps between the two periods, in order. */
export const STEPS: { key: Bucket; label: string }[] = [
  { key: "more", label: "Selling more" },
  { key: "less", label: "Selling less" },
  { key: "new", label: "New" },
  { key: "stopped", label: "Stopped" },
];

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
