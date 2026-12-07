// Interfaces
import type { Cell, ShareSeg, TagTone } from "../interfaces";

/** A tag's look by its tone: a red one points somewhere to look, amber is worth a look, grey is plain. */
export const TAG_CLASS: Record<TagTone, string> = {
  red: "bg-severity_critical_bg text-severity_critical_text",
  amber: "bg-severity_watch_bg text-severity_watch_text",
  grey: "bg-fill_muted text-content",
};

/** A share bar segment's fill by whose it is. */
export const SEG_CLASS: Record<ShareSeg["tone"], string> = {
  lead: "bg-store_open",
  second: "bg-store_open/60",
  rest: "bg-fill_track_strong",
};

/** A row's dot by its mark. */
export const MARK_CLASS = {
  red: "bg-red-500",
  amber: "bg-amber-400",
  grey: "bg-fill_track_strong",
  navy: "bg-brand_navy",
} as const;

/** A cell's text. */
export const cellText = (c: Cell): string => (typeof c === "string" ? c : c.t);
