// Utils
import { amount } from "../../utils/format";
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

/** How much of the week chart's height a column takes, 0 to 1, beside the biggest week of either list. More returned than sold takes none. */
export const columnShare = (value: number, most: number) => (value > 0 ? value / most : 0);

/** An amount short enough to sit on a column: "$52k", "$2.5k", "900", "$1.2M". */
export const shortAmount = (v: number, metric: CompMetric) => {
  const size = Math.abs(v);
  if (size < 999.5) return amount(Math.round(v), metric);
  const [unit, letter] = size < 999500 ? [1000, "k"] : [1000000, "M"];
  const short = (size / unit).toFixed(size / unit < 9.95 ? 1 : 0);
  return `${v < 0 ? "-" : ""}${metric === "qty" ? "" : "$"}${Number(short)}${letter}`;
};
