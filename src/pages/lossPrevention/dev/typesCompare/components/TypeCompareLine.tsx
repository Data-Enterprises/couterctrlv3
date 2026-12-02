// Hooks
import { memo } from "react";

// Utils
import { formatChange } from "../../utils";
import { pctGapText } from "../../utils/compare";
import { overUsualText, TYPE_COMPARE_COLS, weeksText } from "../utils";

// Interfaces
import type { TypeCompareRow } from "../interfaces";

// Components
import GapPill from "../../components/GapPill";

interface TypeCompareLineProps {
  row: TypeCompareRow;
  selected: boolean;
  onPick: (type: string) => void;
}

/**
 * One type in the comparison: its two weeks and what this store's is worth over its usual, here against its usual,
 * the counterpart against its usual (tinted), and the gap, or a grey "Only here" pill.
 */
const TypeCompareLine = ({ row, selected, onPick }: TypeCompareLineProps) => {
  const over = overUsualText(row.here, row.metric);
  return (
    <button
      onClick={() => onPick(row.type)}
      className={`w-full grid gap-2.5 items-center px-2.5 py-2 text-left text-[12.5px] text-content border-l-2 border-b border-b-brand_navy/15 transition-colors ${
        selected ? "cc-row-selected" : "border-transparent even:bg-row_stripe hover:bg-fill_soft"
      }`}
      style={{ gridTemplateColumns: TYPE_COMPARE_COLS }}
    >
      <span className="min-w-0 flex flex-col">
        <span className="text-[13.5px] font-semibold truncate">{row.type}</span>
        <span className="text-[11px] text-content/95 truncate">
          {weeksText(row.here, row.theirs, row.metric)}
          {over && (
            <>
              {" · "}
              <span className={`font-semibold ${over.over ? "text-delta_negative_text" : "text-delta_positive_text"}`}>{over.text}</span>
            </>
          )}
        </span>
      </span>
      <span className="text-right tabular-nums">{row.here.pct === null ? "—" : formatChange(row.here.pct)}</span>
      <span className="text-right tabular-nums bg-store_compare_tint -mx-1 px-1 py-[7px]">
        {row.theirs.pct === null ? "—" : formatChange(row.theirs.pct)}
      </span>
      <GapPill gap={row.gap} text={row.only ? `Only ${row.only === "here" ? "here" : "there"}` : pctGapText(row.gap)} narrow />
    </button>
  );
};

export default memo(TypeCompareLine);
