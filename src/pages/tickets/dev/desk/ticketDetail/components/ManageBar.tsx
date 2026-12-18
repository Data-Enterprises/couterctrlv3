// Interfaces
import type { Ticket, TicketStatus } from "../../../../../../api/tickets";

// Components
import SelectFilter from "../../../../../../components-dev/filters/SelectFilter";
import Checkbox from "../../../../../../components-dev/Checkbox";

interface ManageBarProps {
  ticket: Ticket;
  userid: number;
  working: boolean;
  assigneeOptions: { value: string; label: string }[];
  statusOptions: { value: string; label: string }[];
  assign: (assigneeId: number | null) => void;
  markInternal: (value: boolean) => void;
  /** A ticket tech or a programmer: the Internal box shows. */
  canFileInternal: boolean;
  move: (status: TicketStatus, resolution?: string, resolutionType?: string) => void;
  /** Closing asks how it ended first. */
  onClosing: () => void;
}

/** The tech's controls on a ticket: Internal, the assignee and status pickers, and Take it, or Reopen on a closed one. */
const ManageBar = ({
  ticket,
  userid,
  working,
  assigneeOptions,
  statusOptions,
  assign,
  markInternal,
  canFileInternal,
  move,
  onClosing,
}: ManageBarProps) => {
  const closed = ticket.status === "closed";
  return (
    <div data-help="ticket-manage" className="flex flex-wrap items-center gap-2">
      {canFileInternal && (
        <Checkbox
          checked={Boolean(ticket.is_internal)}
          onChange={markInternal}
          disabled={working}
          label={<span className="text-[12px] font-medium text-content">Internal</span>}
        />
      )}
      <SelectFilter
        plain
        searchable
        searchPlaceholder="Find a tech..."
        placeholder="Unassigned"
        options={assigneeOptions}
        value={ticket.assignee_id ? String(ticket.assignee_id) : ""}
        onChange={(value) => assign(value ? Number(value) : null)}
        className="w-[170px]"
      />
      <SelectFilter
        plain
        placeholder="Status"
        options={statusOptions}
        value={ticket.status}
        onChange={(value) => {
          if (value === "closed") onClosing();
          else if (value) move(value as TicketStatus);
        }}
        className="w-[140px]"
      />
      {closed ? (
        <button
          type="button"
          onClick={() => move("open")}
          disabled={working}
          className="cc-btn-primary text-[12px]"
        >
          Reopen
        </button>
      ) : (
        ticket.assignee_id !== userid && (
          <button
            type="button"
            onClick={() => assign(userid)}
            disabled={working}
            className="cc-btn-primary text-[12px]"
          >
            Take it
          </button>
        )
      )}
    </div>
  );
};

export default ManageBar;
