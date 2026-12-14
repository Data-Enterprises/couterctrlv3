// Hooks
import { useItemCompsCtx } from "../../hooks";

// Redux
import {
  removeListSearch,
  showListSearch,
} from "../../../../../features/dev/devItemCompsSlice";

// Utils
import { foundCodes } from "../../utils/lists";
import { CHIP_OFF, CHIP_ON, shownSearch } from "../utils";

// Interfaces
import type { CompList } from "../../../../../interfaces/itemComps";

interface SearchChipsProps {
  list: CompList;
  onPick: () => void;
}

/** A list's searches as chips, each with how many items it found, after All items once there are two. Click one to see its items; × takes it out. */
const SearchChips = ({ list, onPick }: SearchChipsProps) => {
  const { dispatch } = useItemCompsCtx();
  if (!list.searches.length) return null;
  const one = shownSearch(list);
  const show = (label: string | null) => {
    dispatch(showListSearch({ id: list.id, label }));
    onPick();
  };
  return (
    <div
      className="flex flex-wrap items-center gap-1.5 px-4 pt-2.5 pb-2 flex-shrink-0"
      data-help="searches"
    >
      {list.searches.length > 1 && (
        <>
          <button
            type="button"
            aria-pressed={!one}
            onClick={() => show(null)}
            className={`inline-flex items-center h-6 px-2.5 rounded-full border text-[11.5px] font-semibold ${!one ? CHIP_ON : CHIP_OFF}`}
          >
            All items {foundCodes(list).length.toLocaleString("en-US")}
          </button>
          <span className="w-px h-4 mx-0.5 bg-line_field" />
        </>
      )}
      {list.searches.map((s) => (
        <span
          key={s.label}
          className={`inline-flex items-center h-6 rounded-full border text-[11.5px] font-semibold ${
            s.label === one?.label ? CHIP_ON : CHIP_OFF
          }`}
        >
          <button
            type="button"
            aria-pressed={s.label === one?.label}
            className="pl-2.5 pr-0.5"
            onClick={() => show(s.label)}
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
