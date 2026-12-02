// Utils
import { COLUMN_FILL } from "../../utils";
import { gradeOf, pctChange } from "../../utils/signals";

// Interfaces
import type { BarRow } from "../../interfaces";

interface TypeWeekChartProps {
  days: BarRow[];
  threshold: number;
}

/**
 * A store's seven days for the picked type, filling the cell it is given: a column a day, graded against the same
 * weekday's usual, the usual marked, the day's letter under it; each day's figures on hover.
 */
const TypeWeekChart = ({ days, threshold }: TypeWeekChartProps) => {
  const max = Math.max(1, ...days.flatMap((d) => [d.now, d.usual]));
  return (
    <span className="flex-1 min-w-0 flex flex-col gap-1">
      <span className="flex-1 min-h-[40px] flex items-end gap-1.5">
        {days.map((d) => (
          <span key={d.key} className="relative flex-1 h-full flex items-end" title={`${d.label}: ${Math.round(d.now)} against a usual ${Math.round(d.usual)}`}>
            <span
              className={`w-full rounded-t-sm ${COLUMN_FILL[gradeOf(pctChange(d.now, d.usual), threshold)]}`}
              style={{ height: `${Math.max(4, (d.now / max) * 100)}%` }}
            />
            {/* Measured against the whole column, not the bar, so the mark sits at the usual's own height. */}
            <span className="absolute -left-0.5 -right-0.5 h-0.5 bg-content" style={{ bottom: `${(d.usual / max) * 100}%` }} />
          </span>
        ))}
      </span>
      <span className="flex gap-1.5 text-[10px] text-content/95">
        {days.map((d) => (
          <span key={d.key} className="flex-1 text-center">
            {d.label.charAt(0)}
          </span>
        ))}
      </span>
    </span>
  );
};

export default TypeWeekChart;
