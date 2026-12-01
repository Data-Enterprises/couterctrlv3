// Interfaces
import type { Grade } from "../../interfaces";

/** One cell of a KPI strip: its label, the usual beneath it, this week's value and its change. */
export interface KpiCell {
  label: string;
  sub: string;
  value: string;
  tag: string;
  grade: Grade;
}
