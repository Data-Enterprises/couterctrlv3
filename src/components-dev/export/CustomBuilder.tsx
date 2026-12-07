// Interfaces
import type { ReactNode } from "react";
import type { AggFn } from "../../utils/csvExport";
import type { MetricPick } from "./interfaces";

// Components
import CustomPanes from "./CustomPanes";
import MetricPicker from "./MetricPicker";
import PickList from "./PickList";

interface CustomBuilderProps {
  /** What the rows can be grouped by. */
  dims: { key: string; label: string }[];
  groupBy: Set<string>;
  onGroupBy: (key: string) => void;
  metrics: { key: string; label: string }[];
  picks: Map<string, MetricPick>;
  onMetric: (key: string) => void;
  onMetricFn: (key: string, fn: AggFn) => void;
  /** The file as picked. */
  columns: { key: string; label: string }[];
  rows: Record<string, ReactNode>[];
  /** Why there is nothing to preview, if not that nothing is picked. */
  empty?: ReactNode;
  /** Anything the page puts above the lists, such as a data source. */
  children?: ReactNode;
}

/** The Custom side most pages share: group by some fields, combine some metrics, and see the file's first rows. */
const CustomBuilder = ({ dims, groupBy, onGroupBy, metrics, picks, onMetric, onMetricFn, columns, rows, empty, children }: CustomBuilderProps) => (
  <CustomPanes columns={columns} rows={rows} empty={empty}>
    {children}
    <PickList title="Group by" options={dims} on={(k) => groupBy.has(k)} onPick={onGroupBy} />
    <MetricPicker metrics={metrics} picks={picks} onToggle={onMetric} onFn={onMetricFn} />
  </CustomPanes>
);

export default CustomBuilder;
