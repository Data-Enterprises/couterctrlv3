// Interfaces
import type { Ticket } from "../../../../api/tickets";

// Components
import PriorityTag from "./PriorityTag";
import StatusTag from "./StatusTag";

interface TicketHeaderProps {
  ticket: Ticket;
}

/** The navy bar on top of a ticket: number, title, and Internal, status and priority tags. */
const TicketHeader = ({ ticket }: TicketHeaderProps) => {
  return (
    <div className="flex-shrink-0 rounded-t-xl bg-brand_navy text-custom-white px-4 py-3 flex items-center gap-2.5 flex-wrap">
      <span className="font-mono text-[12.5px] text-custom-white/95">
        {ticket.ticket_number}
      </span>
      <h2 className="text-[16px] font-semibold flex-1 min-w-0 truncate">
        {ticket.title}
      </h2>
      {ticket.is_internal && (
        <span className="text-[11.5px] font-semibold rounded px-2 py-0.5 bg-custom-white text-brand_navy">
          Internal
        </span>
      )}
      <StatusTag status={ticket.status} size="head" />
      <PriorityTag priority={ticket.priority} size="head" />
    </div>
  );
};

export default TicketHeader;
