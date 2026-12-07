// Interfaces
import type { ItemGradingMetric } from "../../../../../utils/itemMargins";
import type { SubDeptMargin } from "../../../../../interfaces";
import type { SubDeptEntry } from "../../interfaces";
import type { SubDeptGrade } from "../../../../../features/dev/devSubMarginSlice";

export type ExportPreset =
  "items" | "items_vs_ly" | "cost" | "nocost" | "all_depts" | "upc_list";

export type CustomSource = "ty" | "ly";

/** The presets narrowed by grade. */
export type GradedPreset = Extract<
  ExportPreset,
  "items_vs_ly" | "all_depts" | "upc_list"
>;

/** One preset: its name, what it holds and what one row of it is. */
export interface MarginPreset {
  id: ExportPreset;
  label: string;
  description: string;
  note: string;
}

export interface MarginPerfExportModalProps {
  onClose: () => void;
  storeName: string;
  subDeptName: string;
  dateRange: string;
  tyMargins: SubDeptMargin[];
  lyMargins: SubDeptMargin[];
  threshold: number;
  /** Every department in the current search, for the all-departments preset. */
  subDepts: SubDeptEntry[];
  /** Their grades, which already carry each department's TY/LW/LY item rows —
   *  so a store-wide export costs no extra calls. Fills in as grading finishes,
   *  which is why the preset says how many are in hand. */
  grades: Record<string, SubDeptGrade>;
  /** The page's Margin/Sales toggle. Severity has to mean here what it means on
   *  screen, so the export grades on the same metric rather than assuming one. */
  gradingMetric: ItemGradingMetric;
  loadingGrades: boolean;
}
