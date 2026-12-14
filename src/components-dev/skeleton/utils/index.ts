// Utils
import { PCT_COL_W } from "../../../utils/severity";

/** Name bars, row by row: fixed rather than random so the rows hold still. */
export const SKETCH_NAME_W = ["62%", "48%", "71%", "55%", "40%", "66%", "52%", "58%"];

/** Detail lines under a name, row by row: shorter than the name above them. */
export const SKETCH_SUB_W = ["34%", "26%", "40%", "30%", "22%", "36%", "28%", "32%"];

/** A Performance list's figure columns: TY, then vs LW and vs LY. */
export const PERF_LIST_COLS = ["64px", `${PCT_COL_W}px`, `${PCT_COL_W}px`];

/** A phone list row: a name over its detail line, and one figure. */
export const PHONE_ROW_SKELETON = { cols: ["56px"], subline: true };

/** A figure column's width when the caller names none. */
export const FIGURE_W = "44px";

/** A receipt's line descriptions, line by line. */
export const SKETCH_LINE_W = ["70%", "52%", "84%", "60%", "46%", "76%", "58%", "66%"];

/** An entry card's fields: a label bar over a field bar. */
export const SKETCH_FIELD_W = ["28%", "36%", "22%"];
