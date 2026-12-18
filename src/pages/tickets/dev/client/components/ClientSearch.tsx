// Components
import TextFilter from "../../../../../components-dev/filters/TextFilter";
import { PlusIcon } from "@heroicons/react/20/solid";

interface ClientSearchProps {
  search: string;
  onSearch: (value: string) => void;
  onNew: () => void;
}

/** The row under the header: the ticket search and New ticket. */
const ClientSearch = ({ search, onSearch, onNew }: ClientSearchProps) => (
  <div data-help="client-search" className="flex flex-none items-center gap-1.5 border-b border-line_hair p-2.5">
    <TextFilter
      value={search}
      onChange={onSearch}
      placeholder={"Search tickets\u2026"}
      className="flex-1"
    />
    <button
      data-help="new-ticket"
      type="button"
      onClick={onNew}
      className="cc-btn-primary flex flex-shrink-0 items-center gap-1 text-[12px]"
    >
      <PlusIcon className="h-3.5 w-3.5" />
      New ticket
    </button>
  </div>
);

export default ClientSearch;
