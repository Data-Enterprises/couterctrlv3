// Interfaces
import type { CtaTone } from "../../interfaces";
import type { Side } from "../interfaces";

/** A compared list's colour: navy for A, blue for B (bars and badges). */
export const SIDE_FILL: Record<Side, string> = { A: "bg-brand_navy", B: "bg-compare_b" };

/** The store picker's sticky header row. */
export const COMPARE_PICKER_HEAD =
  "sticky top-0 z-10 bg-custom-white grid items-center gap-2.5 px-2 py-1.5 border-b border-brand_navy/15";

/** Informational, not a grade. The strip under the split bar explains what
 *  the bar leaves out; nothing in it is a verdict on the store, so it takes
 *  the neutral tone rather than borrowing a severity colour. */
export const COMPARE_NOTE_TONE: CtaTone = {
  border: "border-brand_navy/25",
  bg: "bg-bkg",
  hoverBg: "hover:bg-brand_navy/5",
  text: "text-content",
};
