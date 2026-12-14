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
  <div className="flex flex-none flex-wrap gap-x-7 gap-y-2 border-b border-brand_line bg-brand_paper px-5 py-3">
    {clientFacts(ticket, userid).map((f) => (
      <span key={f.label} className="flex flex-col gap-0.5">
        <span className="cc-caps text-[10.5px]">{f.label}</span>
        <span className="text-[13px] font-semibold">{f.value}</span>
      </span>
    ))}
  </div>
);

export default ClientFacts;
