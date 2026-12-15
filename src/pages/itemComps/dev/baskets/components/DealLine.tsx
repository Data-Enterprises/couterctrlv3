// Utils
import { DEAL_BOX_COLS } from "../utils";

// Interfaces
import type { ReactNode } from "react";

interface DealLineProps {
  label: ReactNode;
  /** Deal, then regular. */
  cells: ReactNode[];
  last?: boolean;
}

/** One line of the deal box: what it is, then deal and regular. */
const DealLine = ({ label, cells, last = false }: DealLineProps) => (
  <div
    className={`${DEAL_BOX_COLS} min-h-6 ${last ? "" : "border-b border-line_hair"}`}
  >
    <span className="flex items-center gap-1.5 min-w-0 truncate">{label}</span>
    {cells.map((c, i) => (
      <span key={i} className="text-right whitespace-nowrap">
        {c}
      </span>
    ))}
  </div>
);

export default DealLine;
