// Utils
import { GRADE_DOT } from "../../utils";

// Interfaces
import type { Grade } from "../../interfaces";

interface TrendSparkProps {
  /** Two weeks ago, last week, this week. */
  weeks: [number, number, number] | null;
  /** This week's bar takes the store's grade. */
  grade: Grade;
}

/** A store's three weeks as three small bars, this week coloured by its grade; a dash until the day reads land. */
const TrendSpark = ({ weeks, grade }: TrendSparkProps) => {
  if (!weeks) return <span className="text-center text-content/95">—</span>;
  const max = Math.max(1, ...weeks);
  return (
    <span className="flex items-end justify-center gap-0.5 h-4" title="Two weeks ago, last week, this week">
      {weeks.map((w, i) => (
        <span
          key={i}
          className={`w-1.5 rounded-sm ${i === 2 ? GRADE_DOT[grade] : "bg-brand_navy/30"}`}
          style={{ height: `${Math.max(8, (w / max) * 100)}%` }}
        />
      ))}
    </span>
  );
};

export default TrendSpark;
