// Interfaces
import type { HourSummaryCell } from "../interfaces";

interface HoursSummaryStripProps {
  cells: HourSummaryCell[];
}

/** What the hours add up to, under the head: the day's gap, the hours on the wrong side, the widest hour, each store against its usual. */
const HoursSummaryStrip = ({ cells }: HoursSummaryStripProps) => (
  <div className="mt-2.5 grid grid-cols-4 rounded-lg border border-brand_navy/15 bg-custom-white">
    {cells.map((c, i) => (
      <div key={c.label} className={`px-3 py-1.5 text-center min-w-0 ${i ? "border-l border-brand_navy/15" : ""}`}>
        <div className="text-[10px] cc-caps truncate">{c.label}</div>
        <div className="text-[14px] font-bold tabular-nums text-content truncate">{c.value}</div>
        <div className="text-[11px] text-content/95 truncate">{c.sub}</div>
      </div>
    ))}
  </div>
);

export default HoursSummaryStrip;
