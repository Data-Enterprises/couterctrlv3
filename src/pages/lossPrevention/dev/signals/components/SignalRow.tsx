// Hooks
import { memo } from "react";

// Utils
import { formatPct } from "../../../../../utils/severity";
import { formatMeasure, GRADE_DOT, GRADE_PILL } from "../../utils";
import { measureOf } from "../../utils/signals";

// Interfaces
import type { LpMetric } from "../../../../../features/dev/devLossPreventionSlice";
import type { Signal } from "../../interfaces";

interface SignalRowProps {
  row: Signal;
  metric: LpMetric;
  selected: boolean;
  onPick: (key: string) => void;
}

/** One cashier, lane or hour in its list: its grade, name, usual week, transactions, this week and the change. */
const SignalRow = ({ row, metric, selected, onPick }: SignalRowProps) => (
  <button
    onClick={() => onPick(row.key)}
    className={`w-full flex items-center gap-2 px-2.5 py-2 text-left transition-colors border-l-2 border-b border-b-brand_navy/15 ${
      selected ? "cc-row-selected" : "border-transparent hover:bg-fill_soft"
    }`}
  >
    <span className={`w-2 h-2 rounded-full flex-shrink-0 ${GRADE_DOT[row.grade]}`} />
    <span className="min-w-0 flex-1">
      <span className="block text-[12px] font-medium text-content truncate">{row.label}</span>
      <span className="block text-[11px] text-content/95 truncate">
        {row.usual ? `usual ${formatMeasure(measureOf(row.usual, metric), metric)}` : "new this week, no usual yet"}
      </span>
    </span>
    <span className="w-9 text-right text-[12px] text-content flex-shrink-0">{row.totals.trans}</span>
    <span className="w-14 text-right text-[12px] font-semibold text-content flex-shrink-0">
      {formatMeasure(measureOf(row.totals, metric), metric)}
    </span>
    <span className={`w-[62px] text-center text-[12px] font-semibold py-0.5 rounded flex-shrink-0 ${GRADE_PILL[row.grade]}`}>
      {row.pct === null ? "—" : formatPct(row.pct)}
    </span>
  </button>
);

export default memo(SignalRow);
