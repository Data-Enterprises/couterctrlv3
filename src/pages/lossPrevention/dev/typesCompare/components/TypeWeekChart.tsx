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
 * A store's seven days for the picked type as a small chart for a scorecard row: a column a day, graded against
 * the same weekday's usual, the usual marked; each day's figures on hover.
 */
const TypeWeekChart = ({ days, threshold }: TypeWeekChartProps) => {
  const max = Math.max(1, ...days.flatMap((d) => [d.now, d.usual]));
  return (
    <span className="flex items-end gap-[3px] h-[26px]">
      {days.map((d) => (
        <span
          key={d.key}
          title={`${d.label}: ${Math.round(d.now)} against a usual ${Math.round(d.usual)}`}
          className={`relative w-[9px] rounded-t-sm ${COLUMN_FILL[gradeOf(pctChange(d.now, d.usual), threshold)]}`}
          style={{ height: `${Math.max(8, (d.now / max) * 100)}%` }}
        >
          <span className="absolute -left-px -right-px h-0.5 bg-content" style={{ bottom: `${(d.usual / max) * 100}%` }} />
        </span>
      ))}
    </span>
  );
};

export default TypeWeekChart;
