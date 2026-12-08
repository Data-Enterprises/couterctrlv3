// Interfaces
import type { SubDeptMargin } from "../../../../../interfaces";
import type { VendorMetric, VendorRow } from "../../utils";

export type ExportPreset =
  "vendors" | "items" | "items_graded" | "all_vendors" | "upc_list";

export type CustomSource = "tw" | "lw" | "ly";

/** The presets narrowed by grade. */
export type GradedPreset = Extract<
  ExportPreset,
  "items_graded" | "all_vendors" | "upc_list"
>;

/** One preset: its name, what it holds and how big it is. */
export interface VendorPreset {
  id: ExportPreset;
  label: string;
  description: string;
  note: string;
  disabled: boolean;
}

export interface VendorExportProps {
  onClose: () => void;
  storeName: string;
  vendorName: string;
  dateRange: string;
  /** Every vendor — the left panel's list. */
  rows: VendorRow[];
  /** Item rows for the open vendor only. */
  vendorRaw: { tw: SubDeptMargin[]; lw: SubDeptMargin[]; ly: SubDeptMargin[] };
  /** Item rows for every vendor — the search already holds them, which is what
   *  makes the all-vendors preset free. */
  allRaw: { tw: SubDeptMargin[]; lw: SubDeptMargin[]; ly: SubDeptMargin[] };
  metric: VendorMetric;
  threshold: number;
  itemThreshold: number;
  weekDates: string[];
  selectedDay: string | null;
}
