// Utils
import { RESULT_COLS } from "../utils";

// Interfaces
import type { FoundItem } from "../../../../../interfaces/itemComps";

// Components
import Checkbox from "../../../../../components-dev/Checkbox";

interface ResultRowProps {
  item: FoundItem;
  on: boolean;
  /** The other compared list, when it holds this item too. */
  alsoIn: string | null;
  onTick: (on: boolean) => void;
}

/** One found item: ticked in, or struck through when left out. */
const ResultRow = ({ item, on, alsoIn, onTick }: ResultRowProps) => (
  <div
    className={`${RESULT_COLS} h-[34px] rounded-md even:bg-row_stripe hover:bg-fill_soft text-content`}
  >
    <Checkbox checked={on} onChange={onTick} ariaLabel={item.name} />
    <span className="flex items-center gap-2 min-w-0">
      <button
        type="button"
        tabIndex={-1}
        onClick={() => onTick(!on)}
        className={`text-[13px] font-medium truncate text-left ${on ? "" : "line-through"}`}
      >
        {item.name}
      </button>
      {on && alsoIn && (
        <span className="px-2 py-0.5 rounded-full bg-severity_watch_bg text-severity_watch_text text-[11px] font-semibold whitespace-nowrap">
          Also in {alsoIn}
        </span>
      )}
    </span>
    <span className="text-[12px] tabular-nums select-text">{item.code}</span>
    <span className="text-right text-[13px] font-semibold tabular-nums">
      {Math.round(item.units).toLocaleString("en-US")}
    </span>
    <span className="text-right text-[13px] tabular-nums">
      {item.carts.toLocaleString("en-US")}
    </span>
  </div>
);

export default ResultRow;
