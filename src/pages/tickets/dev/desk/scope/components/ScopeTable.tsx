// Utils
import { scopeByCompany } from "../utils";

// Interfaces
import type { TicketStore } from "../../../../../../api/tickets";

// Components
import { XMarkIcon } from "@heroicons/react/20/solid";

interface ScopeTableProps {
  stores: TicketStore[];
  /** Remove buttons show: an open ticket and someone who can change it. */
  editable: boolean;
  working: boolean;
  onRemove: (store: TicketStore) => void;
}

/** A ticket's stores, a block per company, each with a Remove button. */
const ScopeTable = ({ stores, editable, working, onRemove }: ScopeTableProps) => (
  <div className="overflow-hidden rounded-lg border border-line_hair">
    <div className="grid grid-cols-[minmax(0,1fr)_180px_44px] border-b border-line_field bg-fill_soft">
      <span className="cc-caps px-3 py-2 text-[10px]">Store</span>
      <span className="cc-caps px-3 py-2 text-[10px]">Company</span>
      <span />
    </div>
    {scopeByCompany(stores).map((c) => (
      <div key={c.name}>
        <div className="flex items-center gap-2.5 border-b border-line_hair bg-fill_soft px-3 py-1.5">
          <span className="text-[12.5px] font-semibold">{c.name}</span>
          <span className="text-[11px]">
            {c.stores.length} {c.stores.length === 1 ? "store" : "stores"}
          </span>
        </div>
        {c.stores.map((s) => (
          <div
            key={s.storeid}
            className="grid grid-cols-[minmax(0,1fr)_180px_44px] items-center border-b border-line_hair text-[12.5px] last:border-b-0"
          >
            <span className="truncate px-3 py-2">{s.store_name}</span>
            <span className="truncate px-3 py-2">{c.name}</span>
            <span className="flex justify-end pr-2.5">
              {editable && (
                <button
                  type="button"
                  onClick={() => onRemove(s)}
                  disabled={working}
                  aria-label={`Remove ${s.store_name} from this ticket`}
                  title="Remove from this ticket"
                  className="flex h-6 w-6 items-center justify-center rounded-full border border-line_field transition-colors hover:border-brand_danger_line hover:text-brand_danger disabled:opacity-40"
                >
                  <XMarkIcon className="h-3.5 w-3.5" />
                </button>
              )}
            </span>
          </div>
        ))}
      </div>
    ))}
  </div>
);

export default ScopeTable;
