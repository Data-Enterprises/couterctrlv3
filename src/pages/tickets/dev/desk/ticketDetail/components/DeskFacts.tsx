// Utils
import { stampText, visibleLabels, whenText } from "../../../utils/ticketsUtils";

// Interfaces
import type { Ticket } from "../../../../../../api/tickets";

interface DeskFactsProps {
  ticket: Ticket;
  /** No assign control below: say who has it. */
  showTech: boolean;
}

/** A desk ticket's facts: who opened it and when, its last change or when it closed, its category, and its labels. */
const DeskFacts = ({ ticket, showTech }: DeskFactsProps) => {
  const facts = [
    { label: "Opened by", value: ticket.opened_by_name },
    { label: "Opened", value: stampText(ticket.created_at) },
    ticket.closed_at
      ? { label: "Closed", value: stampText(ticket.closed_at) }
      : { label: "Updated", value: whenText(ticket.updated_at) },
    { label: "Category", value: ticket.category_name ?? "Not set" },
    ...(showTech ? [{ label: "Tech", value: ticket.assigned_tech ?? "Unassigned" }] : []),
  ];
  return (
    <div className="flex flex-wrap items-end gap-x-5 gap-y-1.5">
      {facts.map((f) => (
        <span key={f.label} className="flex flex-col gap-0.5 whitespace-nowrap">
          <span className="cc-caps text-[10px]">{f.label}</span>
          <span className="text-[12.5px] font-semibold">{f.value}</span>
        </span>
      ))}
      {visibleLabels(ticket).map((l) => (
        <span
          key={l.id}
          className="rounded px-1.5 py-[1px] text-[10.5px] font-semibold"
          style={{ background: `${l.color}22`, color: l.color }}
        >
          {l.name}
        </span>
      ))}
    </div>
  );
};

export default DeskFacts;
