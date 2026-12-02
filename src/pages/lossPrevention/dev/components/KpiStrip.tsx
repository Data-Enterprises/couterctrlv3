// Utils
import { GRADE_PILL } from "../utils";

// Interfaces
import type { KpiCell } from "../interfaces";

interface KpiStripProps {
  cells: KpiCell[];
}

/** A KPI strip, centred like Sales': the label, this week against its usual ("$4,873.30 vs $1,577.15"), and the change as a graded tag beneath. */
const KpiStrip = ({ cells }: KpiStripProps) => (
  <div className="grid grid-cols-4 divide-x divide-line_hair border-b border-line_hair bg-fill_soft flex-shrink-0">
    {cells.map((c) => (
      <div key={c.label} className="px-3 pt-2.5 pb-2 text-center min-w-0">
        <div className="text-[11px] cc-caps-strong">{c.label}</div>
        {/* Centred on the "vs": this week to its left, the usual to its right. */}
        <div className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-baseline gap-x-1.5 mt-0.5 whitespace-nowrap">
          <span className="text-right text-[15px] font-bold text-content">{c.value}</span>
          <span className="text-[12px] font-bold text-content">{c.usual === null ? "|" : "vs"}</span>
          <span className="text-left text-[12px] font-bold text-content">{c.usual ?? "no usual week"}</span>
        </div>
        <div className="mt-1">
          <span className={`text-[12px] cc-tag ${GRADE_PILL[c.grade]}`}>{c.tag}</span>
        </div>
      </div>
    ))}
  </div>
);

export default KpiStrip;
