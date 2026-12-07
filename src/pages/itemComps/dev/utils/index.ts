// Interfaces
import type { Side } from "../../../../components-dev/compare/interfaces";
import type { CompMetric } from "../../../../interfaces/itemComps";

/** The two lists, in order. */
export const SIDES: Side[] = ["A", "B"];

export const METRIC_CHOICES: { value: CompMetric; label: string }[] = [
  { value: "sales", label: "Sales" },
  { value: "qty", label: "Qty" },
];

/** The rule under a list's name, in its colour. */
export const SIDE_RULE: Record<Side, string> = { A: "border-brand_navy", B: "border-compare_b" };

/** A card on the report, as in Sales' Summary: the navy card shadow lifts it off the panel's white. */
export const CARD = "rounded-[10px] border border-brand_line bg-brand_paper shadow-card";

/** A table's heading row inside a card. */
export const TABLE_HEAD = "rounded-md bg-fill_muted cc-caps text-[11px]";

/** A bar that belongs to neither list. */
export const NEUTRAL_BAR = "bg-brand_slate/50";

/** Text in the colour of its direction. */
export const changeText = (up: boolean | null) =>
  up === null ? "text-content" : up ? "text-delta_positive_text" : "text-delta_negative_text";

/** A change as a tag, in the colour of its direction. */
export const changePill = (up: boolean | null) =>
  up === null ? "bg-fill_track text-content" : up ? "bg-delta_positive_bg text-delta_positive_text" : "bg-delta_negative_bg text-delta_negative_text";
