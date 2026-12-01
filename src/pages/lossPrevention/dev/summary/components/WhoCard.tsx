// Utils
import { formatMeasure, signedMeasure } from "../../utils";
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

/** Summary's cashiers or lanes to look at: how many are critical, and the three worst, each with its usual week beside its change. */
const WhoCard = ({ title, noun, signals, metric, onAll }: WhoCardProps) => {
  const counts = gradeCounts(signals);
  return (
    <div className={`${SUMMARY_CARD} p-3.5 flex flex-col min-w-0`}>
      <div className="flex items-center">
        <span className="text-[14px] font-semibold text-content flex-1">{title}</span>
        <button onClick={onAll} className="text-[12px] font-semibold text-brand_navy_hover hover:underline">
          All {noun} &rsaquo;
        </button>
      </div>
      <div className="flex items-baseline gap-2">
        <span className="text-[22px] font-bold text-content">
          {counts.critical} of {signals.length}
        </span>
        <span className="text-[14px] text-content/95">{noun} critical</span>
      </div>
      <div className="border-t border-brand_line mt-2">
        {signals.slice(0, 3).map((s) => (
          <div key={s.key} className="flex items-baseline gap-3 py-2 border-b border-line_hair text-[14px] text-content">
            <span className="flex-1 min-w-0 font-medium truncate">{s.label}</span>
            <span className="text-[12px] text-content/95 whitespace-nowrap">
              {s.usual ? `usual ${formatMeasure(measureOf(s.usual, metric), metric)}` : "no usual week"}
            </span>
            <span className="font-semibold min-w-[56px] text-right">
              {s.usual ? signedMeasure(measureOf(s.totals, metric) - measureOf(s.usual, metric), metric) : formatMeasure(measureOf(s.totals, metric), metric)}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default WhoCard;
