// Utils
import { NO_SALES } from "../../utils/upcs";
import { RESULT_COLS, RESULT_COLS_SEARCH } from "../utils";

// Interfaces
import type { FoundItem } from "../../../../../interfaces/itemComps";

// Components
import Checkbox from "../../../../../components-dev/Checkbox";
import Bar from "../../../../../components-dev/skeleton/Bar";

interface ResultRowProps {
  item: FoundItem;
  on: boolean;
  /** Its sub department, once its sales are in. */
  sub: string | undefined;
  loading: boolean;
  /** The discount that found it, when its own name didn't. */
  discount: string | undefined;
  /** The other compared list, when it holds this item too. */
  alsoIn: string | null;
  /** The searches that found it, when the list has more than one. */
  searches?: string;
  onTick: (on: boolean) => void;
}

/** One found item: ticked in, or struck through when left out. */
const ResultRow = ({
  item,
  on,
  sub,
  loading,
  discount,
  alsoIn,
  searches,
  onTick,
}: ResultRowProps) => (
  <div
    className={`${searches === undefined ? RESULT_COLS : RESULT_COLS_SEARCH} h-[34px] rounded-md even:bg-row_stripe hover:bg-fill_soft text-content`}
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
      {discount && (
        <span className="px-2 py-0.5 rounded-full border border-line_field bg-fill_muted text-[11px] font-semibold whitespace-nowrap">
          {discount}
        </span>
      )}
      {on && alsoIn && (
        <span className="px-2 py-0.5 rounded-full bg-severity_watch_bg text-severity_watch_text text-[11px] font-semibold whitespace-nowrap">
          Also in {alsoIn}
        </span>
      )}
    </span>
    {searches !== undefined && (
      <span className="text-[12px] truncate" title={searches}>
        {searches}
      </span>
    )}
    <span className="text-[12px] truncate" title={sub}>
      {sub ?? (loading && item.name !== NO_SALES && <Bar w="58px" h={10} />)}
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
