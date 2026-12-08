// Hooks
import { useItemCompsCtx } from "../../hooks";

// Redux
import {
  removeListSearch,
  showListSearch,
} from "../../../../../features/dev/devItemCompsSlice";

// Interfaces
import type { CompList } from "../../../../../interfaces/itemComps";

interface SearchChipsProps {
  list: CompList;
  onPick: () => void;
}

/** A list's searches as chips, each with how many items it found. Click one to see its items; × takes it out. */
const SearchChips = ({ list, onPick }: SearchChipsProps) => {
  const { dispatch } = useItemCompsCtx();
  if (!list.searches.length) return null;
  return (
    <div
      className="flex flex-wrap items-center gap-1.5 px-4 pt-2.5 pb-2 flex-shrink-0"
      data-help="searches"
    >
      {list.searches.map((s) => (
        <span
          key={s.label}
          className={`inline-flex items-center h-6 rounded-full border text-[11.5px] font-semibold ${
            s.label === list.shown
              ? "bg-brand_navy border-brand_navy text-custom-white"
              : "bg-custom-white border-brand_line_2 text-content"
          }`}
        >
          <button
            type="button"
            aria-pressed={s.label === list.shown}
            className="pl-2.5 pr-0.5"
            onClick={() => {
              dispatch(showListSearch({ id: list.id, label: s.label }));
              onPick();
            }}
          >
            {s.kind === "name" ? `"${s.label}"` : s.label}{" "}
            {s.items.length.toLocaleString("en-US")}
          </button>
          <button
            type="button"
            title="Remove this search"
            aria-label={`Remove ${s.label}`}
            className="pl-1 pr-2"
            onClick={() =>
              dispatch(removeListSearch({ id: list.id, label: s.label }))
            }
          >
            ×
          </button>
        </span>
      ))}
    </div>
  );
};

export default SearchChips;
