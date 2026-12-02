// Hooks
import { memo } from "react";

// Utils
import { PCT_COL_W } from "../../../../../utils/severity";
import { formatChange, formatMeasure, GRADE_DOT, GRADE_PILL } from "../../utils";
import { measureOf } from "../../utils/signals";
import { TRANS_COL_W, TY_COL_W } from "../utils";

// Interfaces
import type { LpMetric } from "../../../../../features/dev/devLossPreventionSlice";
import type { Signal } from "../../interfaces";

interface StoreRowProps {
  row: Signal;
  /** The store's biggest exception type this week, shown when every type is counted. */
  leadType: string | null;
  metric: LpMetric;
  isSelected: boolean;
  onClick: (row: Signal) => void;
}

/** One store in the list: its grade, name, usual week and leading type, this week, the change against usual and its transactions. */
const StoreRow = ({ row, leadType, metric, isSelected, onClick }: StoreRowProps) => (
  <button
    onClick={() => onClick(row)}
    className={`w-full flex items-center gap-2.5 p-3 text-left transition-colors border-l-2 border-b border-b-brand_navy/15 ${
      isSelected ? "cc-row-selected" : "border-transparent hover:bg-fill_soft"
    }`}
  >
    <span
      className={`w-2.5 h-2.5 rounded-full flex-shrink-0 ${GRADE_DOT[row.grade]}`}
      title={row.grade === "ungraded" ? "Not graded: nothing in the two weeks before to compare with" : undefined}
    />
    <div className="min-w-0 flex-1">
      <div className="text-[13px] font-medium text-content truncate">{row.label}</div>
      <div className="text-[12px] text-content/95 truncate">
        Usual <span className="font-semibold">{row.usual ? formatMeasure(measureOf(row.usual, metric), metric) : "—"}</span>
        {leadType && <> | mostly {leadType}</>}
      </div>
    </div>
    <div className="flex items-center gap-[14px]">
      <span className="text-[13px] font-semibold text-content flex-shrink-0 pl-2.5 text-right" style={{ width: TY_COL_W }}>
        {formatMeasure(measureOf(row.totals, metric), metric)}
      </span>
      <span
        className={`text-[13px] font-semibold px-1.5 py-1 rounded text-center flex-shrink-0 whitespace-nowrap ${GRADE_PILL[row.grade]}`}
        style={{ minWidth: PCT_COL_W }}
      >
        {row.pct === null ? "—" : formatChange(row.pct)}
      </span>
      <span className="text-[13px] text-content text-center flex-shrink-0" style={{ width: TRANS_COL_W }}>
        {row.totals.trans}
      </span>
    </div>
  </button>
);

export default memo(StoreRow);
