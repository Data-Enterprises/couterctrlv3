// Utils
import { formatMeasure } from "../../../utils";
import { gradeOf, pctChange } from "../../../utils/signals";
import { TYPE_BAR_FILL } from "../../utils";

// Interfaces
import type { LpMetric } from "../../../../../../features/dev/devLossPreventionSlice";
import type { BarRow } from "../../../interfaces";

interface TypesSlideProps {
  bars: BarRow[];
  metric: LpMetric;
  threshold: number;
}

/** The Types slide: each exception type this week, coloured by its grade against its usual week, with a tick at the usual.
 *  A type with no dollars (No Sale) shows its qty on a scale of its own. */
const TypesSlide = ({ bars, metric, threshold }: TypesSlideProps) => {
  const max = Math.max(1, ...bars.filter((b) => !b.unit).flatMap((b) => [b.now, b.usual]));
  const scaleOf = (b: BarRow) => (b.unit ? Math.max(1, b.now, b.usual) : max);
  const show = (b: BarRow, n: number) => (b.unit ? `${formatMeasure(n, b.unit)} qty` : formatMeasure(n, metric));
  return (
    <div className="p-3 flex flex-col">
      {bars.map((b) => (
        <div key={b.key} className="grid grid-cols-[92px_minmax(0,1fr)_64px_84px] gap-2.5 items-center py-2 border-b border-line_hair text-[12px] text-content">
          <span className="font-medium truncate">{b.label}</span>
          <span className="relative h-5 rounded bg-bkg">
            <span className={`absolute left-0 top-0 bottom-0 rounded ${TYPE_BAR_FILL[gradeOf(pctChange(b.now, b.usual), threshold)]}`} style={{ width: `${(b.now / scaleOf(b)) * 100}%` }} />
            <span className="absolute -top-1 -bottom-1 w-0.5 bg-content" style={{ left: `${(b.usual / scaleOf(b)) * 100}%` }} />
          </span>
          <span className="text-right font-bold">{show(b, b.now)}</span>
          <span className="text-right">usual {show(b, b.usual)}</span>
        </div>
      ))}
    </div>
  );
};

export default TypesSlide;
