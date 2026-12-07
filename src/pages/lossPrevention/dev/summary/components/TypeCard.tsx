// Utils
import { formatChange, formatMeasure, GRADE_PILL } from "../../utils";
import { measureOf, metricFor } from "../../utils/signals";
import { SUMMARY_CARD } from "../utils";

// Interfaces
import type { LpMetric } from "../../../../../features/dev/devLossPreventionSlice";
import type { LineTotals, Signal } from "../../interfaces";

interface TypeCardProps {
  totals: LineTotals;
  types: Signal[];
  metric: LpMetric;
  onAll: () => void;
}

/** Summary's exception types: the store's total, then each type against its usual week (No Sale in qty, since it has no dollars), and the way to the Types tab. */
const TypeCard = ({ totals, types, metric, onAll }: TypeCardProps) => (
  <div className={`${SUMMARY_CARD} p-3.5 flex flex-col min-w-0`}>
    <div className="flex items-center">
      <span className="text-[14px] font-semibold text-content flex-1">By exception type</span>
      <button onClick={onAll} className="text-[12px] font-semibold text-brand_navy_hover hover:underline">
        All types &rsaquo;
      </button>
    </div>
    <div className="flex items-baseline gap-2">
      <span className="text-[22px] font-bold text-content">{formatMeasure(measureOf(totals, metric), metric)}</span>
      <span className="text-[14px] text-content/95">{totals.trans} transactions</span>
    </div>
    <div className="border-t border-brand_line mt-2">
      {types.map((t) => (
        <div key={t.key} className="flex items-center gap-2 py-[7px] border-b border-line_hair text-[14px] text-content">
          <span className="flex-1 min-w-0 truncate">{t.label}</span>
          <span className="font-semibold">{formatMeasure(measureOf(t.totals, metricFor(t.key, metric)), metricFor(t.key, metric))}</span>
          <span className={`text-[11px] cc-tag ${GRADE_PILL[t.grade]}`}>{t.pct === null ? "new" : formatChange(t.pct)}</span>
        </div>
      ))}
    </div>
  </div>
);

export default TypeCard;
