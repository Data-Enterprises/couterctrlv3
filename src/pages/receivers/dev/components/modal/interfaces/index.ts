// Interfaces
import type { AggFn } from "../../../../../../utils/csvExport";

export interface DimDef {
  key: string;
  label: string;
}
export interface MetricDef {
  key: string;
  label: string;
}

export interface ActiveMetric {
  key: string;
  fn: AggFn;
  label: string;
}

export interface MappedColumn {
  key: string;
  label: string;
}
