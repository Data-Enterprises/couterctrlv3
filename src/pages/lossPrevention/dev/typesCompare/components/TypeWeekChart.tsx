// Utils
import { COLUMN_FILL } from "../../utils";
import { gradeOf, pctChange } from "../../utils/signals";

// Interfaces
import type { BarRow } from "../../interfaces";

interface TypeWeekChartProps {
  days: BarRow[];
  threshold: number;
}

/** A store's seven days for the picked type: a small column a day, graded against the same weekday's usual, the usual marked. */
const TypeWeekChart = ({ days, threshold }: TypeWeekChartProps) => {
  const max = Math.max(1, ...days.flatMap((d) => [d.now, d.usual]));
  return (
    <div className="flex flex-col gap-1">
      <div className="flex items-end gap-[5px] h-10">
        {days.map((d) => (
          <span
            key={d.key}
            title={`${d.label}: ${Math.round(d.now)} against a usual ${Math.round(d.usual)}`}
            className={`relative flex-1 rounded-t-sm ${COLUMN_FILL[gradeOf(pctChange(d.now, d.usual), threshold)]}`}
            style={{ height: `${Math.max(4, (d.now / max) * 100)}%` }}
          >
            <span className="absolute -left-0.5 -right-0.5 h-0.5 bg-content" style={{ bottom: `${(d.usual / max) * 100}%` }} />
          </span>
        ))}
      </div>
      <div className="flex gap-[5px] text-[10px] text-content/95">
        {days.map((d) => (
          <span key={d.key} className="flex-1 text-center">
            {d.label.charAt(0)}
          </span>
        ))}
      </div>
    </div>
  );
};

export default TypeWeekChart;
