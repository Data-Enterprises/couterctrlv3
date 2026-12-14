// Components
import { MagnifyingGlassIcon } from "@heroicons/react/24/outline";

interface ClientSearchProps {
  search: string;
  onSearch: (value: string) => void;
  pending: boolean;
  loading: boolean;
  onRefresh: () => void;
  onNew: () => void;
}

/** The row under the header: search, refresh (it reads New when the list has moved) and New ticket. */
const ClientSearch = ({
  search,
  onSearch,
  pending,
  loading,
  onRefresh,
  onNew,
}: ClientSearchProps) => (
  <div className="flex flex-none items-center gap-2 border-b border-brand_line px-4 py-3">
    <label className="flex h-[38px] min-w-0 flex-1 items-center gap-2 rounded-md border border-line_field bg-brand_paper px-3">
      <MagnifyingGlassIcon className="h-4 w-4 flex-none text-content/95" />
      <input
        type="text"
        value={search}
        onChange={(e) => onSearch(e.target.value)}
        placeholder="Search tickets"
        aria-label="Search your tickets"
        className="min-w-0 flex-1 bg-transparent text-[13px] outline-none placeholder:text-brand_placeholder"
      />
    </label>
    <button
      type="button"
      onClick={onRefresh}
      disabled={loading}
      title={pending ? "Your tickets have changed since this list was read" : "Refresh"}
      aria-label="Refresh"
      className={`h-[38px] flex-none rounded-md border px-3 text-[12px] transition-colors disabled:opacity-40 ${
        pending
          ? "border-filter_active_border bg-filter_active font-semibold text-brand_navy_hover"
          : "border-brand_line_2 hover:border-brand_slate"
      }`}
    >
      {loading ? "\u2026" : pending ? "New" : "\u21bb"}
    </button>
    <button
      data-help="new-ticket"
      type="button"
      onClick={onNew}
      className="cc-btn-primary h-[38px] flex-none px-4 text-[13px]"
    >
      + New ticket
    </button>
  </div>
);

export default ClientSearch;
