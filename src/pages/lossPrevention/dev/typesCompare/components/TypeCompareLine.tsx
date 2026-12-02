// Hooks
import { memo } from "react";

// Utils
import { formatBigNumber } from "../../../../../utils";
import { GRADE_DOT } from "../../utils";
import { gapText, TYPE_LIST_COLS, typeLineSays } from "../utils";

// Interfaces
import type { TypeCompareRow } from "../interfaces";

interface TypeCompareLineProps {
  row: TypeCompareRow;
  selected: boolean;
  /** The counterpart's number, for the line under the name. */
  theirsShort: string;
  onPick: (type: string) => void;
}

/**
 * One type in the left column, as Sales' Sub dept compare list: its grade here, its name, how far ahead of the
 * counterpart it is and on how many transactions, and under it each store's drift on its usual. A click only
 * changes what the report beside it shows.
 */
const TypeCompareLine = ({ row, selected, theirsShort, onPick }: TypeCompareLineProps) => {
  // More exceptions here is the bad direction.
  const ink = (n: number | null) => (n === null || n === 0 ? "text-content" : n > 0 ? "text-delta_negative_text" : "text-delta_positive_text");
  return (
    <button
      onClick={() => onPick(row.type)}
      className={`w-full text-left px-3 py-1.5 border-b border-b-brand_navy/15 border-l-2 transition-colors ${
        selected ? "cc-row-selected" : "border-transparent hover:bg-fill_soft"
      }`}
    >
      <span className="grid items-center gap-2" style={{ gridTemplateColumns: TYPE_LIST_COLS }}>
        <span className={`block w-2 h-2 rounded-full flex-shrink-0 ${row.only ? "bg-ungraded" : GRADE_DOT[row.here.grade]}`} />
        <span className="min-w-0 truncate text-[12px] font-semibold text-content">{row.type}</span>
        <span className={`text-right text-[12px] font-bold tabular-nums whitespace-nowrap ${ink(row.gap)}`}>{gapText(row)}</span>
        <span className={`text-right text-[12px] tabular-nums whitespace-nowrap ${ink(row.transGap)}`}>
          {row.transGap === null ? "—" : `${row.transGap > 0 ? "+" : row.transGap < 0 ? "−" : ""}${formatBigNumber(Math.abs(row.transGap), 0)}`}
        </span>
      </span>
      <span className="block pl-4 text-[11px] text-content/95 truncate">{typeLineSays(row, theirsShort)}</span>
    </button>
  );
};

export default memo(TypeCompareLine);
