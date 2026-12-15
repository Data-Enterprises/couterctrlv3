// Utils
import { initialsOf } from "../../../utils/ticketsUtils";
import { addedText } from "../utils";

// Interfaces
import type { Ticket, TicketTech } from "../../../../../../api/tickets";
import type { TechChanges } from "../interfaces";

// Components
import HeaderIconButton from "../../../../../../components-dev/HeaderIconButton";
import { XMarkIcon } from "@heroicons/react/20/solid";
import TechForm from "./TechForm";
import HeldTickets from "./HeldTickets";

interface TechRecordProps {
  tech: TicketTech;
  techs: TicketTech[];
  held: Ticket[];
  canManageTechs: boolean;
  working: boolean;
  /** Tickets that did not move, named. */
  moveError: string | null;
  onClose: () => void;
  onSave: (changes: TechChanges) => void;
  onMove: (tickets: Ticket[], assigneeId: number) => void;
}

/** A picked tech: who they are, four facts, their record and the tickets they hold. */
const TechRecord = ({ tech, techs, held, canManageTechs, working, moveError, onClose, onSave, onMove }: TechRecordProps) => {
  const others = techs.filter((t) => t.is_active && t.tech_id !== tech.tech_id);
  const facts = [
    { label: "Holding", value: String(tech.ticket_count) },
    { label: "User level", value: String(tech.user_level ?? "") },
    { label: "User ID", value: String(tech.userid) },
    { label: "Added", value: addedText(tech.created_at) },
  ];

  return (
    <section className="cc-panel min-h-0 min-w-0 flex-1 shadow-lg">
      <div className="cc-navy-panel-header flex-none">
        <div className="flex min-h-[26px] items-center gap-2">
          <span className="flex-1 text-[13px] cc-navy-title">Ticket tech</span>
          <HeaderIconButton onClick={onClose} title="Close this tech">
            <XMarkIcon className="h-3.5 w-3.5" />
          </HeaderIconButton>
        </div>
        <div className="flex items-center gap-2 cc-navy-header-row">
          <span className="flex h-7 w-7 flex-none items-center justify-center rounded-full bg-custom-white text-[10px] font-bold text-brand_navy">
            {initialsOf(tech.name)}
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-[13px] cc-navy-title">{tech.name}</span>
            <span className="block truncate font-mono text-[10.5px] text-custom-white">
              {tech.username} | {tech.tech_code ?? "no code"}
            </span>
          </span>
          <span
            className={`flex-none rounded px-1.5 text-[10.5px] font-bold ${
              tech.is_active ? "bg-custom-white text-brand_navy" : "border border-custom-white/50 text-custom-white"
            }`}
          >
            {tech.is_active ? "Active" : "Inactive"}
          </span>
        </div>
      </div>

      <div className="grid flex-none grid-cols-4 border-b border-line_hair bg-brand_paper">
        {facts.map((f) => (
          <span key={f.label} className="flex flex-col gap-0.5 border-l border-line_hair px-4 py-2.5 first:border-l-0">
            <span className="cc-caps text-[10px]">{f.label}</span>
            <span className="text-[12.5px] font-semibold tabular-nums">{f.value}</span>
          </span>
        ))}
      </div>

      {moveError && (
        <div role="alert" className="cc-notice mx-4 mt-2.5 flex-none text-[12px] font-semibold">
          {moveError}
        </div>
      )}

      {/* Record beside Holding on a wide screen, above it otherwise. */}
      <div className="cc-scroll grid grid-cols-1 content-start gap-4 p-4 xl:grid-cols-[minmax(0,320px)_minmax(0,1fr)]">
        <TechForm
          key={tech.tech_id}
          tech={tech}
          techs={techs}
          others={others.length}
          canManageTechs={canManageTechs}
          working={working}
          onSave={onSave}
          onCancel={onClose}
        />
        <HeldTickets
          held={held}
          options={others.map((t) => ({ value: String(t.userid), label: t.name }))}
          canMove={canManageTechs}
          working={working}
          onMove={onMove}
        />
      </div>
    </section>
  );
};

export default TechRecord;
