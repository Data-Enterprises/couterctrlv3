// Utils
import { MARK_CLASS } from "../utils/cells";

// Interfaces
import type { BoardRow } from "../interfaces";

// Components
import { ChevronRightIcon } from "@heroicons/react/20/solid";

interface BoardRowButtonProps {
  row: BoardRow;
  on: boolean;
  onPick: () => void;
}

/** One row on the finding card, as Sales Investigate's: its dot, what it is, its share and its figure; picking it turns the right-hand card. */
const BoardRowButton = ({ row, on, onPick }: BoardRowButtonProps) => (
  <button
    type="button"
    onClick={onPick}
    aria-pressed={on}
    className={`grid grid-cols-[10px_minmax(0,1fr)_auto_96px_14px] gap-2.5 items-center w-full px-2 py-1.5 rounded-md border text-left transition-colors ${
      on ? "cc-row-selected" : "border-transparent hover:bg-fill_soft"
    }`}
  >
    <span className={`w-2.5 h-2.5 rounded-full ${MARK_CLASS[row.mark]}`} />
    <span className={`min-w-0 truncate text-[13px] text-content/95 ${on ? "font-semibold" : ""}`}>
      <span className="font-bold text-content">{row.label}</span> {row.detail}
    </span>
    <span className="text-[12.5px] text-content/95 tabular-nums whitespace-nowrap">{row.share}</span>
    <span className={`text-right text-[13px] font-bold tabular-nums whitespace-nowrap ${row.figHot ? "text-delta_negative_text" : "text-content"}`}>{row.fig}</span>
    <ChevronRightIcon className={`w-3.5 h-3.5 ${on ? "text-brand_navy" : "text-brand_slate_2"}`} />
  </button>
);

export default BoardRowButton;
