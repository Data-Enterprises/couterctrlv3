// Interfaces
import type { CtaTone } from "../../interfaces";

/** The store picker's sticky header row. */
export const COMPARE_PICKER_HEAD =
  "sticky top-0 z-10 bg-custom-white grid items-center gap-2.5 px-2 py-1.5 border-b border-brand_navy/15";

/** The counterpart's bar in a compare chart is hatched, so the pair reads without a second colour. */
export const COMPARE_HATCH =
  "repeating-linear-gradient(135deg, rgb(var(--color-custom-white) / 0.55) 0 3px, transparent 3px 6px)";

/** Informational, not a grade. The strip under the split bar explains what
 *  the bar leaves out; nothing in it is a verdict on the store, so it takes
 *  the neutral tone rather than borrowing a severity colour. */
export const COMPARE_NOTE_TONE: CtaTone = {
  border: "border-brand_navy/25",
  bg: "bg-bkg",
  hoverBg: "hover:bg-brand_navy/5",
  text: "text-content",
};
