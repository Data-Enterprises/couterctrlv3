// Hooks
import { useItemCompsCtx } from "../../hooks";

// Redux
import { clearCompSide } from "../../../../../features/dev/devItemCompsSlice";

// Utils
import { listName, plural } from "../../utils/lists";

// Interfaces
import type { Side } from "../../../../../components-dev/compare/interfaces";
import type { CompList } from "../../../../../interfaces/itemComps";

// Components
import { XMarkIcon } from "@heroicons/react/16/solid";
import ListBadge from "../../../../../components-dev/compare/ListBadge";

interface PairSlotProps {
  side: Side;
  list: CompList | undefined;
  /** Its items, without any the other list took. */
  count: number;
}

/** One side of the pair, as a pill: its badge and its list's name, with its size on hover and an × to take it out. */
const PairSlot = ({ side, list, count }: PairSlotProps) => {
  const { dispatch } = useItemCompsCtx();
  return (
    <span
      title={list ? plural(count, "item") : undefined}
      className={`flex items-center gap-2 min-w-0 pl-1 ${list ? "pr-1" : "pr-3"} py-1 rounded-full border border-line_field bg-custom-white whitespace-nowrap`}
    >
      <ListBadge side={side} />
      <span className="truncate text-[13px] font-bold text-content">
        {list ? listName(list) : "Pick a list"}
      </span>
      {list && (
        <button
          type="button"
          aria-label={`Take ${listName(list)} out of ${side}`}
          title={`Take out of ${side}`}
          onClick={() => dispatch(clearCompSide(side))}
          className="w-5 h-5 flex-shrink-0 rounded-full flex items-center justify-center text-content hover:bg-fill_muted"
        >
          <XMarkIcon className="w-3.5 h-3.5" />
        </button>
      )}
    </span>
  );
};

export default PairSlot;
