// Interfaces
import type { HourSummaryCell } from "../interfaces";

interface HoursSummaryStripProps {
  cells: HourSummaryCell[];
}

/**
 * What the hours add up to, in the panel's KPI strip look (full width, divided, centred): the day's gap, the hours on
 * the wrong side, the widest hour, each store against its usual.
 */
const HoursSummaryStrip = ({ cells }: HoursSummaryStripProps) => (
  <div className="grid grid-cols-4 divide-x divide-line_hair border-b border-line_hair bg-fill_soft flex-shrink-0">
    {cells.map((c) => (
      <div key={c.label} className="px-3 pt-2 pb-1.5 text-center min-w-0">
        <div className="text-[11px] cc-caps-strong truncate">{c.label}</div>
        <div className="text-[15px] font-bold text-content tabular-nums truncate mt-0.5">{c.value}</div>
        <div className="text-[12px] text-content truncate mt-0.5">{c.sub}</div>
      </div>
    ))}
  </div>
);

export default HoursSummaryStrip;
