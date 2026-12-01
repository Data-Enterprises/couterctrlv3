// Utils
import { GRADE_PILL } from "../../utils";

// Interfaces
import type { KpiCell } from "../interfaces";

interface StoreKpisProps {
  cells: KpiCell[];
}

/** A KPI strip: each figure this week with its usual beneath the label and its change as a graded tag. */
const StoreKpis = ({ cells }: StoreKpisProps) => (
  <div className="grid grid-cols-4 divide-x divide-line_hair border-b border-line_hair bg-fill_soft flex-shrink-0">
    {cells.map((c) => (
      <div key={c.label} className="px-3 py-2 min-w-0">
        <div className="text-[10px] cc-caps-strong">{c.label}</div>
        <div className="text-[10px] font-bold text-content">{c.sub}</div>
        <div className="flex items-center gap-2 mt-0.5">
          <span className="text-[14px] font-bold text-content">{c.value}</span>
          <span className={`text-[11px] cc-tag ${GRADE_PILL[c.grade]}`}>{c.tag}</span>
        </div>
      </div>
    ))}
  </div>
);

export default StoreKpis;
