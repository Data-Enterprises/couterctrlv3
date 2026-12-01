// Utils
import { formatMeasure } from "../../../utils";

// Interfaces
import type { LpMetric } from "../../../../../../features/dev/devLossPreventionSlice";
import type { BarRow } from "../../interfaces";

interface TypesSlideProps {
  bars: BarRow[];
  metric: LpMetric;
}

/** The Types slide: each exception type this week, with a tick at its usual week. */
const TypesSlide = ({ bars, metric }: TypesSlideProps) => {
  const max = Math.max(1, ...bars.flatMap((b) => [b.now, b.usual]));
  return (
    <div className="p-3 flex flex-col">
      {bars.map((b) => (
        <div key={b.key} className="grid grid-cols-[92px_minmax(0,1fr)_64px_84px] gap-2.5 items-center py-2 border-b border-line_hair text-[12px] text-content">
          <span className="font-medium truncate">{b.label}</span>
          <span className="relative h-3 rounded bg-bkg">
            <span className={`absolute left-0 top-0 bottom-0 rounded ${b.now > b.usual * 2 ? "bg-red-500" : "bg-brand_navy"}`} style={{ width: `${(b.now / max) * 100}%` }} />
            <span className="absolute -top-0.5 -bottom-0.5 w-0.5 bg-content" style={{ left: `${(b.usual / max) * 100}%` }} />
          </span>
          <span className="text-right font-bold">{formatMeasure(b.now, metric)}</span>
          <span className="text-right">usual {formatMeasure(b.usual, metric)}</span>
        </div>
      ))}
    </div>
  );
};

export default TypesSlide;
