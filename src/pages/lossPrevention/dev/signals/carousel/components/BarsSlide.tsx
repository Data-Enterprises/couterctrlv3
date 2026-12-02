// Utils
import { formatMeasure } from "../../../utils";
import { gradeOf, pctChange } from "../../../utils/signals";
import { COLUMN_FILL } from "../../utils";

// Interfaces
import type { LpMetric } from "../../../../../../features/dev/devLossPreventionSlice";
import type { BarRow } from "../../interfaces";

interface BarsSlideProps {
  bars: BarRow[];
  metric: LpMetric;
  threshold: number;
  /** Show each bar's figure above it (the day slide); the hour slide has too many bars for that. */
  showValues?: boolean;
}

/** A column chart of this week against the usual: By day and By hour, each column coloured by its grade as the rows are graded. */
const BarsSlide = ({ bars, metric, threshold, showValues = false }: BarsSlideProps) => {
  const max = Math.max(1, ...bars.flatMap((b) => [b.now, b.usual]));
  return (
    <div className="h-full flex flex-col gap-1 p-3 min-h-[150px]">
      <div className="flex-1 flex items-end gap-1.5">
        {bars.map((b) => {
          return (
            <div key={b.key} className="flex-1 h-full flex flex-col items-center justify-end gap-0.5" title={`usual ${formatMeasure(b.usual, metric)}`}>
              {showValues && <span className="text-[11px] font-semibold text-content">{formatMeasure(b.now, metric)}</span>}
              <div className="w-4/5 flex-1 relative flex items-end">
                <div className={`w-full rounded-t ${COLUMN_FILL[gradeOf(pctChange(b.now, b.usual), threshold)]}`} style={{ height: `${(b.now / max) * 100}%` }} />
                <div className="absolute -left-0.5 -right-0.5 h-0.5 bg-content" style={{ bottom: `${(b.usual / max) * 100}%` }} />
              </div>
              <span className="text-[11px] text-content/95">{b.label}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default BarsSlide;
