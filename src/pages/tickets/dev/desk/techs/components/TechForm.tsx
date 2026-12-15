// Hooks
import { useState } from "react";

// Utils
import { codeProblem, techChanges } from "../utils";

// Interfaces
import type { TicketTech } from "../../../../../../api/tickets";
import type { TechChanges } from "../interfaces";

// Components
import Checkbox from "../../../../../../components-dev/Checkbox";
import TextField from "../../../../../../components-dev/inputs/TextField";

interface TechFormProps {
  tech: TicketTech;
  /** The whole roster, for codes already taken. */
  techs: TicketTech[];
  /** Other active techs: none left means nobody is told about new tickets. */
  others: number;
  canManageTechs: boolean;
  working: boolean;
  onSave: (changes: TechChanges) => void;
  onCancel: () => void;
}

/** A tech's record: display name, code and whether they can take tickets. Read-only without canManageTechs. */
const TechForm = ({ tech, techs, others, canManageTechs, working, onSave, onCancel }: TechFormProps) => {
  const [name, setName] = useState<string>(tech.display_name ?? "");
  const [code, setCode] = useState<string>(tech.tech_code ?? "");
  const [active, setActive] = useState<boolean>(tech.is_active);
  const problem = codeProblem(code, techs, tech.tech_id);
  const changes = techChanges(tech, name, code, active);
  const standingDown = tech.is_active && !active;

  if (!canManageTechs) {
    return (
      <div className="flex flex-col gap-3 border-b border-line_hair px-4 py-3 xl:border-b-0 xl:border-r">
        <span className="cc-caps text-[10px]">Record</span>
        {[
          { label: "Display name", value: tech.name },
          { label: "Tech code", value: tech.tech_code ?? "No code" },
          { label: "Can take tickets", value: tech.is_active ? "Yes" : "No" },
        ].map((f) => (
          <span key={f.label} className="flex flex-col gap-0.5">
            <span className="text-[11px]">{f.label}</span>
            <span className="text-[12.5px] font-semibold">{f.value}</span>
          </span>
        ))}
        <p className="m-0 text-[12px]">Changing a tech is a programmer's job.</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3 border-b border-line_hair px-4 py-3 xl:border-b-0 xl:border-r">
      <span className="cc-caps text-[10px]">Record</span>
      <TextField label="Display name" value={name} onChange={setName} placeholder={tech.name} />
      <TextField
        label="Tech code"
        value={code}
        onChange={setCode}
        hint={
          problem && (
            <span className={problem.blocks ? "font-semibold text-brand_danger" : "font-semibold text-severity_watch_text"}>
              {problem.text}
            </span>
          )
        }
      />
      <Checkbox
        checked={active}
        onChange={setActive}
        label={<span className="text-[12.5px] font-medium text-content">Can take tickets</span>}
      />
      {standingDown && tech.ticket_count > 0 && (
        <div className="cc-notice text-[12px] font-semibold">
          {tech.name} still holds {tech.ticket_count} {tech.ticket_count === 1 ? "ticket" : "tickets"}. Reassign
          them before saving, or they stay with an inactive tech.
        </div>
      )}
      {standingDown && others === 0 && (
        <div className="cc-notice text-[12px] font-semibold">
          They are the last active tech. With nobody on the desk a new ticket notifies no one.
        </div>
      )}
      <div className="flex gap-2 pt-1">
        <button
          type="button"
          onClick={() => onSave(changes)}
          disabled={working || Object.keys(changes).length === 0 || Boolean(problem?.blocks)}
          className="cc-btn-primary text-[12.5px] disabled:cursor-not-allowed"
        >
          {working ? "Saving..." : "Save"}
        </button>
        <button type="button" onClick={onCancel} className="cc-btn-outline text-[12.5px]">
          Cancel
        </button>
      </div>
    </div>
  );
};

export default TechForm;
