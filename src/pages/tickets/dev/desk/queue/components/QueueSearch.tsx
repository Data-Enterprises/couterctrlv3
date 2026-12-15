// Components
import TextFilter from "../../../../../../components-dev/filters/TextFilter";
import { FunnelIcon } from "@heroicons/react/20/solid";

interface QueueSearchProps {
  search: string;
  onSearch: (value: string) => void;
  placeholder: string;
  filtersOpen: boolean;
  onFilters: () => void;
  /** A status, priority or store filter is narrowing the list. */
  narrowed: boolean;
}

/** The search over the desk's list, and the button that shows its filters. */
const QueueSearch = ({
  search,
  onSearch,
  placeholder,
  filtersOpen,
  onFilters,
  narrowed,
}: QueueSearchProps) => (
  <div data-help="queue-search" className="flex flex-none items-center gap-1.5 border-b border-line_hair p-2.5">
    <TextFilter
      value={search}
      onChange={onSearch}
      placeholder={placeholder}
      className="flex-1"
    />
    <button
      type="button"
      onClick={onFilters}
      aria-expanded={filtersOpen}
      title="Filter by status, priority or store"
      aria-label="Filters"
      className={`flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-md border text-brand_navy transition-colors ${
        narrowed
          ? "border-filter_active_border bg-filter_active"
          : "border-line_strong hover:bg-fill_soft"
      }`}
    >
      <FunnelIcon className="h-3.5 w-3.5" />
    </button>
  </div>
);

export default QueueSearch;
