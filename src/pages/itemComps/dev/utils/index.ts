// Interfaces
import type { Side } from "../../../../components-dev/compare/interfaces";
import type { CompMetric } from "../../../../interfaces/itemComps";

/** The two lists, in order. */
export const SIDES: Side[] = ["A", "B"];

export const METRIC_CHOICES: { value: CompMetric; label: string }[] = [
  { value: "sales", label: "Sales" },
  { value: "qty", label: "Qty" },
];

/** A card on the report, as in Sales' Summary: the navy card shadow lifts it off the panel's white. */
export const CARD =
  "rounded-[10px] border border-brand_line bg-brand_paper shadow-card";

/** A table's heading row inside a card. */
export const TABLE_HEAD = "rounded-md bg-fill_muted cc-caps text-[11px]";

/** A row of a pair card: what it is, then each list. */
export const PAIR_COLS =
  "grid grid-cols-[minmax(0,1fr)_78px_78px] gap-2 items-center px-3.5";

/** A list's colour on a line, as `SIDE_FILL` is on a bar. */
export const SIDE_STROKE: Record<Side, string> = {
  A: "stroke-brand_navy",
  B: "stroke-compare_b",
};

/** A bar that belongs to neither list. */
export const NEUTRAL_BAR = "bg-brand_slate/50";

/** Text in the colour of its direction. */
export const changeText = (up: boolean | null) =>
  up === null
    ? "text-content"
    : up
      ? "text-delta_positive_text"
      : "text-delta_negative_text";

/** A change as a tag, in the colour of its direction. */
export const changePill = (up: boolean | null) =>
  up === null
    ? "bg-fill_track text-content"
    : up
      ? "bg-delta_positive_bg text-delta_positive_text"
      : "bg-delta_negative_bg text-delta_negative_text";

/** How much of the week chart's height a column takes, 0 to 1, beside the biggest week of either list. More returned than sold takes none. */
export const columnShare = (value: number, most: number) =>
  value > 0 ? value / most : 0;
