// Utils
import { PRICED_UNITS_LABEL } from "../../utils/pricedUnits";

// Interfaces
import type { RowMetricKey } from "../../utils/itemMargins";
import type { ExportMode } from "../interfaces";

/** Served straight from `public/`, so this is a path and not a fetch. */
export const DOC = "/coming-soon.html";

/** The info button's shell classes on navy and on light backgrounds. */
export const SHELL: Record<"navy" | "light", string> = {
  navy: "w-[22px] h-[22px] rounded border border-custom-white/20 text-custom-white/95 hover:text-custom-white hover:border-custom-white/40",
  light: "w-7 h-7 rounded-full text-content/95 active:bg-bkg",
};

/** The info button's icon size on navy and on light backgrounds. */
export const GLYPH: Record<"navy" | "light", string> = {
  navy: "w-3.5 h-3.5",
  light: "w-5 h-5",
};

/** An export window's width on each side: the Presets list, and Custom with its preview. */
export const EXPORT_WIDTH: Record<ExportMode, number> = { presets: 620, custom: 1140 };

/** The tallest an export window grows before its contents scroll; a shorter screen caps it sooner. */
export const EXPORT_HEIGHT = 960;

/** How many rows a custom export's preview shows. */
export const PREVIEW_ROWS = 5;

/** The rows of one yyyy-mm-dd day. */
export const byDate = <T extends { sale_date: string }>(src: T[], dateStr: string) =>
  src.filter((m) => m.sale_date.split("T")[0] === dateStr);

/** Each report row's label. */
export const REPORT_ROW_LABELS: Record<RowMetricKey, string> = {
  margin: "Margin",
  contribution: "Contribution",
  sales: "Sales",
  // Names both units: the row prints pounds on a scale item and a count on
  // everything else, and a bare "Qty" made the pounds look like a count.
  qty: PRICED_UNITS_LABEL,
  cogs: "COGS",
};

/**
 * The Performance left-panel column-header look — identical type scale to the
 * static headers these replaced, so making a column sortable doesn't restyle
 * the header row around it.
 */
export const PERF_SORT_HEADER =
  "text-[11.5px] font-semibold uppercase tracking-wide text-content/95 hover:text-content flex-shrink-0";

/** Copies UPCs to the clipboard, comma separated. */
export const copyToClipboard = (upcs: string[]) => navigator.clipboard.writeText(upcs.join(", "));

// One chip per grade; clicking the active chip goes back to "all".
export const CHIPS = [
  {
    sev: "critical",
    label: "Crit",
    cls: "bg-severity_critical_bg text-severity_critical_text",
    ring: "ring-severity_critical_text/40",
  },
  {
    sev: "watch",
    label: "Watch",
    cls: "bg-severity_watch_bg text-severity_watch_text",
    ring: "ring-severity_watch_text/40",
  },
  {
    sev: "healthy",
    label: "OK",
    cls: "bg-severity_healthy_bg text-severity_healthy_text",
    ring: "ring-severity_healthy_text/40",
  },
] as const;
