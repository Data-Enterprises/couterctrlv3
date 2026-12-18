// Utils
import { whenText } from "../../../utils/ticketsUtils";
import { companyText } from "../../../utils";
import { TECH_CARD } from "../utils";

// Interfaces
import type { Ticket } from "../../../../../../api/tickets";

// Components
import SelectFilter from "../../../../../../components-dev/filters/SelectFilter";

interface HeldTicketsProps {
  held: Ticket[];
  /** Who they can go to: the other active techs. */
  options: { value: string; label: string }[];
  /** Reassign shows: canManageTechs. */
  canMove: boolean;
  working: boolean;
  onMove: (tickets: Ticket[], assigneeId: number) => void;
}

/** The open tickets a tech holds, each with Reassign, and Reassign all over them. */
const HeldTickets = ({ held, options, canMove, working, onMove }: HeldTicketsProps) => (
  <div className={`${TECH_CARD} flex min-w-0 flex-col self-start overflow-hidden`}>
    <div className="flex min-h-[44px] items-center gap-2 border-b border-brand_line bg-fill_soft px-4 py-2">
      <span className="cc-caps flex-1 text-[10px]">Holding | {held.length}</span>
      {canMove && held.length > 1 && options.length > 0 && (
        <SelectFilter
          plain
          searchable
          searchPlaceholder="Find a tech..."
          placeholder="Reassign all"
          options={options}
          value=""
          onChange={(value) => value && !working && onMove(held, Number(value))}
          className="w-[170px]"
        />
      )}
    </div>
    {held.length === 0 && (
      <p className="m-0 px-4 py-3 text-[12.5px]">Not holding any tickets.</p>
    )}
    {held.map((t) => (
      <div key={t.id} className="flex items-center gap-3 border-b border-brand_line px-4 py-2.5 last:border-b-0">
        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span className="truncate text-[12.5px] font-semibold">{t.title}</span>
          <span className="truncate text-[11.5px]">
            <span className="font-mono">{t.ticket_number}</span>
            {companyText(t) ? ` | ${companyText(t)}` : ""}
          </span>
        </span>
        <span className="flex-none text-[11px]">{whenText(t.updated_at)}</span>
        {canMove && options.length > 0 && (
          <SelectFilter
            plain
            searchable
            searchPlaceholder="Find a tech..."
            placeholder="Reassign"
            options={options}
            value=""
            onChange={(value) => value && !working && onMove([t], Number(value))}
            className="w-[150px]"
          />
        )}
      </div>
    ))}
  </div>
);

export default HeldTickets;
