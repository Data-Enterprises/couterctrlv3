// Interfaces
import type { DeskTab } from "../interfaces";

interface TicketTabsProps {
  tab: DeskTab;
  onTab: (tab: DeskTab) => void;
  messages: number;
  /** "2 companies | 4 stores". */
  scope: string;
  /** Edit scope is open. */
  editing: boolean;
}

/** Conversation | Scope under a ticket's facts, each with its count. */
const TicketTabs = ({ tab, onTab, messages, scope, editing }: TicketTabsProps) => {
  const tabs: { key: DeskTab; label: string; count: string }[] = [
    { key: "conversation", label: "Conversation", count: String(messages) },
    { key: "scope", label: editing ? "Scope | editing" : "Scope", count: scope },
  ];
  return (
    <nav data-help="ticket-tabs" aria-label="Ticket views" className="flex flex-none gap-1 border-b border-line_hair px-4">
      {tabs.map((t) => (
        <button
          key={t.key}
          type="button"
          onClick={() => onTab(t.key)}
          aria-pressed={tab === t.key}
          className={`-mb-px flex items-center gap-2 border-b-2 px-2.5 pb-2 pt-2.5 text-[12.5px] ${
            tab === t.key ? "border-brand_navy font-semibold" : "border-transparent font-medium"
          }`}
        >
          {t.label}
          <span
            className={`rounded px-1.5 py-px text-[10.5px] font-bold tabular-nums ${
              tab === t.key ? "bg-brand_navy text-custom-white" : "bg-fill_muted text-content"
            }`}
          >
            {t.count}
          </span>
        </button>
      ))}
    </nav>
  );
};

export default TicketTabs;
