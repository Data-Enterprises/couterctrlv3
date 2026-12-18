// Utils
import { clientFacts } from "../utils";

// Interfaces
import type { Ticket } from "../../../../../api/tickets";

interface ClientFactsProps {
  ticket: Ticket;
  userid: number;
}

/** The row under a client's ticket header: who opened it, when, its category and its tech. */
const ClientFacts = ({ ticket, userid }: ClientFactsProps) => (
  <div className="flex flex-none flex-wrap gap-x-6 gap-y-1.5 border-b border-line_hair bg-brand_paper px-4 py-2.5">
    {clientFacts(ticket, userid).map((f) => (
      <span key={f.label} className="flex flex-col gap-0.5">
        <span className="cc-caps text-[10px]">{f.label}</span>
        <span className="text-[12.5px] font-semibold">{f.value}</span>
      </span>
    ))}
  </div>
);

export default ClientFacts;
