// Utils
import { alsoFrom, initialsOf, openerStats, whenText } from "../../utils/ticketsUtils";
import { companyText } from "../../utils";

// Interfaces
import type { Ticket } from "../../../../../api/tickets";

// Components
import StatusTag from "../../components/StatusTag";

interface TicketSidebarProps {
  ticket: Ticket;
  tickets: Ticket[];
  onSelect: (id: number) => void;
}

/** Who sent it: the opener, their history in four figures, and what else they have filed. */
const TicketSidebar = ({ ticket, tickets, onSelect }: TicketSidebarProps) => {
  const stats = openerStats(tickets, ticket);
  const others = alsoFrom(tickets, ticket);
  const history = [
    { label: "Tickets filed", value: String(stats.filed) },
    { label: "Open now", value: String(stats.open) },
    { label: "First seen", value: stats.first ? whenText(stats.first) : "Today" },
    { label: "Most about", value: stats.topCategory ?? "No category" },
  ];

  return (
    <aside data-help="who-sent" className="cc-panel h-full w-[260px] flex-none shadow-lg 2xl:w-[300px]">
      <div className="flex-shrink-0 cc-navy-panel-header">
        <div className="flex min-h-[24px] items-end gap-3">
          <span className="flex-shrink-0 text-[13px] cc-navy-title">Who sent it</span>
        </div>
        <div className="flex items-center gap-2 cc-navy-header-row">
          <span className="flex h-7 w-7 flex-none items-center justify-center rounded-full bg-custom-white/15 text-[10px] font-bold text-custom-white">
            {initialsOf(ticket.opened_by_name)}
          </span>
          <span className="min-w-0">
            <span className="block truncate text-[12.5px] cc-navy-title">
              {ticket.opened_by_name}
            </span>
            <span className="block truncate font-mono text-[10.5px] text-custom-white">
              {[ticket.opened_by_username, companyText(ticket)].filter(Boolean).join(" | ")}
            </span>
          </span>
        </div>
      </div>

      <div className="cc-scroll">
        <div className="flex flex-col gap-2 border-b border-line_hair px-3.5 py-3">
          <span className="cc-caps text-[10px]">Their history</span>
          <div className="grid grid-cols-2 gap-2">
            {history.map((h) => (
              <div
                key={h.label}
                className="flex min-w-0 flex-col gap-0.5 rounded-lg border border-line_hair bg-brand_paper px-2.5 py-2"
              >
                <span className="text-[11px]">{h.label}</span>
                <span className="truncate text-[12.5px] font-semibold tabular-nums">{h.value}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="px-3.5 pb-1.5 pt-3">
          <span className="cc-caps text-[10px]">Also from them | {others.length}</span>
        </div>
        {others.length === 0 ? (
          <p className="px-3.5 pb-3.5 text-[12px]">Nothing else open or closed.</p>
        ) : (
          others.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => onSelect(t.id)}
              className="flex w-full flex-col gap-1 border-b border-line_hair px-3.5 py-2 text-left transition-colors hover:bg-fill_soft"
            >
              <span className="flex w-full items-baseline gap-2">
                <span className="min-w-0 flex-1 truncate text-[12px] font-semibold">{t.title}</span>
                <span className="flex-none text-[10.5px]">{whenText(t.updated_at)}</span>
              </span>
              <span className="flex items-center gap-1.5">
                <StatusTag status={t.status} size="row" />
                <span className="font-mono text-[10.5px]">{t.ticket_number}</span>
              </span>
            </button>
          ))
        )}
      </div>
    </aside>
  );
};

export default TicketSidebar;
