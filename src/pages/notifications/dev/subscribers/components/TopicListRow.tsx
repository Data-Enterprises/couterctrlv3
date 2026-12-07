// Utils
import { KIND_LABEL } from "../utils";

// Interfaces
import type { Tile } from "../../interfaces";

// Components
import SubscribedMark from "../../components/SubscribedMark";

interface TopicListRowProps {
  tile: Tile;
  selected: boolean;
  onPick: () => void;
}

/** One topic or group in the side list: its name and kind, your check, and its subscriptions. */
const TopicListRow = ({ tile, selected, onPick }: TopicListRowProps) => (
  <button
    type="button"
    onClick={onPick}
    aria-pressed={selected}
    className={`w-full text-left px-3 py-2 border-l-2 flex items-center gap-2 transition-colors ${
      selected ? "cc-row-selected" : "border-transparent hover:bg-custom-white"
    }`}
  >
    <span className="flex-1 min-w-0">
      <span className="block text-[12px] font-medium text-content truncate">
        {tile.title}
      </span>
      <span className="block text-[10.5px] text-content/95">
        {KIND_LABEL[tile.kind]}
      </span>
    </span>
    {tile.mine.length ? <SubscribedMark mine={tile.mine} /> : null}
    <span className="text-[11px] text-content/95 tabular-nums">
      {tile.rows.length}
    </span>
  </button>
);

export default TopicListRow;
