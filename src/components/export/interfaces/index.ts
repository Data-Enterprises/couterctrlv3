// Interfaces
import type { AggFn } from "../../../utils/csvExport";
import type { Severity } from "../../../utils/severity";

/** An export window's two sides: ready-made datasets, or a grouping of the user's own. */
export type ExportMode = "presets" | "custom";

/** What colours an option chip: a grade, or a grade that isn't one ("No usual week"). */
export type ChipTone = Severity | "ungraded";

/** One option chip. */
export interface OptionChip<K extends string = string> {
  id: K;
  label: string;
  /** How many rows it holds. */
  count?: number;
  /** Set for a grade, which takes its severity colours. */
  tone?: ChipTone;
  disabled?: boolean;
}

/** One line of a tick list. */
export interface PickOption<K extends string = string> {
  key: K;
  label: string;
  /** A short figure at its right, such as a row count. */
  note?: string;
  disabled?: boolean;
}

/** A custom export's metric: whether it is in the file, and how it is combined. */
export interface MetricPick {
  fn: AggFn;
  enabled: boolean;
}
