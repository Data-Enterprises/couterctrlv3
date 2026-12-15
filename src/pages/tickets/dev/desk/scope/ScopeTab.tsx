// Hooks
import { useState, type Dispatch, type SetStateAction } from "react";
import { useTicketsCtx } from "../../hooks";

// Utils
import { storesOf } from "../../utils";

// Interfaces
import type { Ticket, TicketStore } from "../../../../../api/tickets";

// Components
import ScopeTable from "./components/ScopeTable";
import ScopeEditor from "./components/ScopeEditor";

interface ScopeTabProps {
  ticket: Ticket;
  /** The stores being edited, or null while reading. */
  draft: number[] | null;
  setDraft: Dispatch<SetStateAction<number[] | null>>;
  leaving: boolean;
  onDiscard: () => void;
  onKeep: () => void;
}

/** A ticket's Scope tab: its stores by company, Remove with Undo, and Edit scope in the panel. */
const ScopeTab = ({ ticket, draft, setDraft, leaving, onDiscard, onKeep }: ScopeTabProps) => {
  const ctx = useTicketsCtx();
  const [removed, setRemoved] = useState<TicketStore | null>(null);
  const [error, setError] = useState<string | null>(null);
  const stores = storesOf(ticket);
  const closed = ticket.status === "closed";
  const editable = ctx.canManage && !closed;

  if (draft !== null) {
    return (
      <ScopeEditor
        ticket={ticket}
        draft={draft}
        setDraft={setDraft}
        leaving={leaving}
        onDiscard={onDiscard}
        onKeep={onKeep}
      />
    );
  }

  const save = async (ids: number[], undone: TicketStore | null) => {
    setError(null);
    const why = await ctx.setStores(ids);
    if (why) setError(why);
    else setRemoved(undone);
  };

  return (
    <div className="cc-scroll flex flex-col gap-3 px-4 py-3">
      <div data-help="scope" className="flex items-center gap-2.5">
        <span className="flex-1 text-[12px]">
          {closed ? "Reopen the ticket to change its scope." : ""}
        </span>
        {editable && (
          <button
            type="button"
            onClick={() => setDraft(stores.map((s) => s.storeid))}
            className="cc-btn-outline text-[12px]"
          >
            Edit scope
          </button>
        )}
      </div>
      {removed && (
        <div className="cc-notice flex items-center gap-2.5 text-[12px] font-semibold">
          <span className="flex-1">{removed.store_name} was removed from this ticket.</span>
          <button
            type="button"
            onClick={() => save([...stores.map((s) => s.storeid), removed.storeid], null)}
            disabled={ctx.working}
            className="cc-btn-outline py-0.5 text-[12px]"
          >
            Undo
          </button>
        </div>
      )}
      {error && (
        <p role="alert" className="m-0 text-[11.5px] text-brand_danger">
          {error}
        </p>
      )}
      {stores.length === 0 ? (
        <p className="m-0 text-[12.5px]">Not about a store.</p>
      ) : (
        <ScopeTable
          stores={stores}
          editable={editable}
          working={ctx.working}
          onRemove={(store) =>
            save(
              stores.filter((s) => s.storeid !== store.storeid).map((s) => s.storeid),
              store,
            )
          }
        />
      )}
    </div>
  );
};

export default ScopeTab;
