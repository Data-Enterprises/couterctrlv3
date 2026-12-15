// Utils
import { AGE_TONE } from "../utils";

// Interfaces
import type { Ticket } from "../../../../../../api/tickets";
import type { AgeTone } from "../interfaces";

// Components
import PriorityTag from "../../../components/PriorityTag";

interface QueueRowProps {
  ticket: Ticket;
  /** The company and stores, already joined. */
  scope: string;
  age: string;
  tone: AgeTone;
  selected: boolean;
  onSelect: (id: number) => void;
}

/** One ticket in the desk's list: title and age, then number, company and stores, and Internal or Urgent. */
const QueueRow = ({ ticket, scope, age, tone, selected, onSelect }: QueueRowProps) => (
  <button
    type="button"
    onClick={() => onSelect(ticket.id)}
    aria-current={selected}
    className={`flex w-full flex-col gap-1 border-b border-line_hair px-3 py-2.5 text-left transition-colors ${
      selected ? "cc-row-selected" : "hover:bg-fill_soft"
    }`}
  >
    <span className="flex w-full items-center gap-2">
      <span className="min-w-0 flex-1 truncate text-[12.5px] font-semibold">
        {ticket.title}
      </span>
      <span
        className={`flex-none rounded px-1.5 py-px text-[11px] font-semibold tabular-nums ${AGE_TONE[tone]}`}
      >
        {age}
      </span>
    </span>
    <span className="flex w-full items-center gap-2 text-[11.5px]">
      <span className="flex-none font-mono text-[11px]">{ticket.ticket_number}</span>
      <span className="min-w-0 flex-1 truncate">{scope}</span>
      {ticket.is_internal && (
        <span className="flex-none rounded bg-brand_navy px-1.5 py-px text-[10px] font-semibold text-custom-white">
          Internal
        </span>
      )}
      {ticket.priority === "urgent" && <PriorityTag priority="urgent" size="row" />}
    </span>
  </button>
);

export default QueueRow;
