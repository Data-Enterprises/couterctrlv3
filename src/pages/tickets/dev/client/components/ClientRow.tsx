// Utils
import { whenText } from "../../utils/ticketsUtils";

// Interfaces
import type { Ticket } from "../../../../../api/tickets";

// Components
import PriorityTag from "../../components/PriorityTag";

interface ClientRowProps {
  ticket: Ticket;
  /** Who opened it, its stores and its category, already joined. */
  line: string;
  selected: boolean;
  onSelect: (id: number) => void;
}

/** One ticket in a client's list: title, priority when raised, when it last moved; then number, who and where, and its tech. */
const ClientRow = ({ ticket, line, selected, onSelect }: ClientRowProps) => (
  <button
    type="button"
    onClick={() => onSelect(ticket.id)}
    aria-current={selected}
    className={`flex w-full flex-col gap-1 border-b border-brand_line px-4 py-3 text-left transition-colors ${
      selected ? "bg-row_selected" : "hover:bg-fill_soft"
    }`}
  >
    <span className="flex w-full items-center gap-2.5">
      <span className="min-w-0 flex-1 truncate text-[13px] font-semibold">
        {ticket.title}
      </span>
      {(ticket.priority === "high" || ticket.priority === "urgent") && (
        <PriorityTag priority={ticket.priority} size="row" />
      )}
      <span className="flex-none font-mono text-[12px] text-content/95">
        {whenText(ticket.closed_at ?? ticket.updated_at)}
      </span>
    </span>
    <span className="flex w-full items-center gap-2 text-[12.5px]">
      <span className="flex-none font-mono text-[12px] text-content/95">
        {ticket.ticket_number}
      </span>
      <span className="min-w-0 flex-1 truncate">{line}</span>
      <span className={`flex-none ${ticket.assigned_tech ? "font-semibold" : ""}`}>
        {ticket.assigned_tech ?? "Unassigned"}
      </span>
    </span>
  </button>
);

export default ClientRow;
