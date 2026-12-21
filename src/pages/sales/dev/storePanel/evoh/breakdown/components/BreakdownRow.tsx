// Utils
import { itemCount, money } from "../../utils/format";

// Interfaces
import type { BreakdownBar } from "../interfaces";

interface BreakdownRowProps {
  row: BreakdownBar;
  bar: string;
  /** The grid is narrowed to it. */
  on: boolean;
  onPick: () => void;
}

/** One bar of a breakdown: its items and value over it. Clicking it narrows the
 *  grid to those items, and again lists them all. */
const BreakdownRow = ({ row, bar, on, onPick }: BreakdownRowProps) => (
  <button
    type="button"
    aria-pressed={on}
    onClick={onPick}
    className={`block w-full px-2 py-[5px] rounded-md border text-left tabular-nums transition-colors ${
      on
        ? "bg-filter_active border-filter_active_border"
        : "border-transparent hover:bg-brand_navy/[0.04]"
    }`}
  >
    <span className="flex items-baseline gap-2 text-[12.5px] leading-[17px]">
      <span className="min-w-0 truncate font-semibold">{row.label}</span>
      <span className="flex-shrink-0 text-[11.5px]">{itemCount(row.items)}</span>
      <span
        className={`flex-shrink-0 ml-auto font-semibold ${
          row.value < 0 ? "text-severity_critical_text" : ""
        }`}
      >
        {money(row.value)}
      </span>
    </span>
    <span className="block h-1.5 mt-[3px] rounded-full overflow-hidden bg-fill_track">
      <span
        className={`block h-full rounded-full cc-bar-x ${bar}`}
        style={{ width: `${row.width}%` }}
      />
    </span>
  </button>
);

export default BreakdownRow;
