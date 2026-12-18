// Utils
import { initialsOf } from "../../../utils/ticketsUtils";

// Interfaces
import type { TicketTech } from "../../../../../../api/tickets";

interface TechListRowProps {
  tech: TicketTech;
  selected: boolean;
  onPick: (techId: number) => void;
}

/** One tech in the roster: name, username and code, and how many tickets they hold. */
const TechListRow = ({ tech, selected, onPick }: TechListRowProps) => (
  <button
    type="button"
    onClick={() => onPick(tech.tech_id)}
    aria-current={selected}
    className={`flex w-full items-center gap-2.5 border-b border-line_hair px-3 py-2 text-left transition-colors ${
      selected ? "cc-row-selected" : "hover:bg-fill_soft"
    }`}
  >
    <span
      className={`flex h-7 w-7 flex-none items-center justify-center rounded-full text-[10px] font-bold ${
        tech.is_active ? "bg-brand_navy text-custom-white" : "border border-dashed border-line_strong text-content"
      }`}
    >
      {initialsOf(tech.name)}
    </span>
    <span className="flex min-w-0 flex-1 flex-col">
      <span className="truncate text-[12.5px] font-semibold">{tech.name}</span>
      <span className="flex min-w-0 items-center gap-1.5 font-mono text-[10.5px]">
        <span className="truncate">
          {tech.username} | {tech.tech_code ?? "no code"}
        </span>
        {/* The one failure the roster cannot fix: the login behind it is off. */}
        {tech.user_active === 0 && (
          <span className="flex-none rounded bg-severity_critical_bg px-1.5 font-semibold uppercase text-severity_critical_text">
            no sign-in
          </span>
        )}
      </span>
    </span>
    <span className="flex flex-none flex-col items-end">
      <span className="text-[13px] font-semibold tabular-nums">{tech.ticket_count}</span>
      <span className="text-[10.5px]">holding</span>
    </span>
  </button>
);

export default TechListRow;
