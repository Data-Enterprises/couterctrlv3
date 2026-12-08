// Utils
import { listName, plural } from "../../utils/lists";

// Interfaces
import type { Side } from "../../../../../components-dev/compare/interfaces";
import type { CompList } from "../../../../../interfaces/itemComps";

// Components
import ListBadge from "../../../../../components-dev/compare/ListBadge";

interface PairSlotProps {
  side: Side;
  list: CompList | undefined;
  /** Its items, without any the other list took. */
  count: number;
}

/** One side of the pair, as a pill: its badge, its list's name and size. */
const PairSlot = ({ side, list, count }: PairSlotProps) => (
  <span className="flex items-center gap-2 min-w-0 pl-1 pr-3 py-1 rounded-full border border-line_field bg-custom-white whitespace-nowrap">
    <ListBadge side={side} />
    <span className="truncate text-[13px] font-bold text-content">
      {list ? listName(list) : "Pick a list"}
    </span>
    {list && (
      <span className="text-[11.5px] text-content">
        {plural(count, "item")}
      </span>
    )}
  </span>
);

export default PairSlot;
