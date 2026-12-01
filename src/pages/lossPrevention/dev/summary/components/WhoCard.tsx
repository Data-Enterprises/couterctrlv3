// Utils
import { formatMeasure, GRADE_DOT, signedMeasure } from "../../utils";
import { gradeCounts, measureOf } from "../../utils/signals";
import { SUMMARY_CARD } from "../utils";

// Interfaces
import type { LpMetric } from "../../../../../features/dev/devLossPreventionSlice";
import type { Signal } from "../../interfaces";

interface WhoCardProps {
  title: string;
  /** What the rows are, plural: "cashiers", "lanes". */
  noun: string;
  signals: Signal[];
  metric: LpMetric;
  onAll: () => void;
}

/** Summary's cashiers or lanes to look at: how many are critical, and the three worst against their usual week. */
const WhoCard = ({ title, noun, signals, metric, onAll }: WhoCardProps) => {
  const counts = gradeCounts(signals);
  return (
    <div className={`${SUMMARY_CARD} p-3.5 flex flex-col min-w-0`}>
      <div className="flex items-center">
        <span className="text-[14px] font-semibold text-content flex-1">{title}</span>
        <button onClick={onAll} className="cc-navy-link text-[12px] font-semibold">
          All {noun} &rsaquo;
        </button>
      </div>
      <span className="text-[22px] font-bold text-content">
        {counts.critical} of {signals.length}
      </span>
      <span className="text-[14px] text-content/95">{noun} critical</span>
      <div className="border-t border-brand_line mt-2">
        {signals.slice(0, 3).map((s) => (
          <div key={s.key} className="flex items-center gap-2 py-[7px] border-b border-line_hair text-[14px] text-content">
            <span className={`w-2.5 h-2.5 rounded-full flex-shrink-0 ${GRADE_DOT[s.grade]}`} />
            <span className="flex-1 min-w-0 flex flex-col">
              <span className="font-medium truncate">{s.label}</span>
              <span className="text-[12px] text-content/95 truncate">
                {s.usual ? `usual ${formatMeasure(measureOf(s.usual, metric), metric)}` : "no usual week"}
              </span>
            </span>
            <span className="font-semibold">
              {s.usual ? signedMeasure(measureOf(s.totals, metric) - measureOf(s.usual, metric), metric) : formatMeasure(measureOf(s.totals, metric), metric)}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default WhoCard;
