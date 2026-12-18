// Utils
import { severityDotClass, type Severity } from "../../../utils/severity";

// Interfaces
import type { ChipTone, ExportMode, OptionChip } from "../interfaces";

/** The window's two sides, with what each does. */
export const EXPORT_MODES: { key: ExportMode; label: string; hint: string }[] = [
  { key: "presets", label: "Presets", hint: "Ready-made reports." },
  { key: "custom", label: "Custom", hint: "Pick your own columns." },
];

/** How many rows Custom's preview shows. */
export const PREVIEW_ROWS = 12;

/** A picked row: the app's row selection, its edge drawn inside so nothing shifts. */
export const PICKED_ROW = "bg-row_selected shadow-[inset_3px_0_0_rgb(var(--color-row-selected-border))]";

/** A chip that is on: a grade in its severity colours, any other choice in the filter's. */
export const CHIP_ON: Record<ChipTone | "plain", string> = {
  critical: "bg-severity_critical_bg border-severity_critical_text/40 text-severity_critical_text",
  watch: "bg-severity_watch_bg border-severity_watch_text/40 text-severity_watch_text",
  healthy: "bg-severity_healthy_bg border-severity_healthy_text/40 text-severity_healthy_text",
  ungraded: "bg-fill_track border-ungraded text-content",
  plain: "bg-filter_active border-filter_active_border text-brand_navy",
};

/** A grade chip's dot, on or off, so it reads as that grade before it is picked. */
export const CHIP_DOT: Record<ChipTone, string> = { ...severityDotClass, ungraded: "bg-ungraded" };

/** The three grades as chips. */
export const GRADE_CHIPS: OptionChip<Severity>[] = [
  { id: "critical", label: "Critical", tone: "critical" },
  { id: "watch", label: "Watch", tone: "watch" },
  { id: "healthy", label: "Healthy", tone: "healthy" },
];

/** Under a dataset's grades when none is left on. */
export const NO_GRADES_HINT = "Pick at least one grade, or this dataset exports nothing.";

/** What the ticked datasets will download as. They share one CSV unless the page saves one each. */
export const datasetSummary = (picked: string[], oneEach = false): string => {
  if (!picked.length) return "Pick at least one dataset";
  if (picked.length === 1) return picked[0];
  return oneEach ? `${picked.length} files, one per dataset` : `${picked.length} datasets in one CSV`;
};

/** What a custom export will download as. */
export const customSummary = (columns: number, rows: number): string => {
  if (!columns) return "Pick at least one column";
  if (!rows) return "No rows to export";
  return `${rows.toLocaleString()} ${rows === 1 ? "row" : "rows"}, ${columns} ${columns === 1 ? "column" : "columns"}`;
};

/** The picks with a whole group ticked or cleared. */
export const withAll = <K>(picked: Set<K>, group: K[], on: boolean): Set<K> =>
  new Set(on ? [...picked, ...group] : [...picked].filter((k) => !group.includes(k)));
