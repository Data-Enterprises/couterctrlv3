// Hooks
import { memo } from "react";

// Utils
import { gapInk, HOUR_ROW_COLS, HOUR_TONE_DOT, hourLineSays, signedFigure } from "../utils";
import { formatBigNumber } from "../../../../utils";

// Interfaces
import type { HourCompareRow, HourTone, HourWords } from "../interfaces";

interface HourRowProps {
  row: HourCompareRow;
  tone: HourTone;
  /** The gap in the list's mode: whole units, or points of each store's day. */
  gapText: string;
  /** The gap's sign in that mode, for its colour. */
  gap: number;
  words: HourWords;
  selected: boolean;
  onPick: () => void;
}

/** One hour in the left column, as the Types compare list: its tone, the hour, the gap and the trans gap, and each store against its usual under it. */
const HourRow = ({ row, tone, gapText, gap, words, selected, onPick }: HourRowProps) => {
  const trans = row.mineTrans - row.theirsTrans;
  return (
    <button
      onClick={onPick}
      className={`w-full text-left px-3 py-1.5 border-b border-b-brand_navy/15 border-l-2 transition-colors ${
        selected ? "cc-row-selected" : "border-transparent hover:bg-fill_soft"
      }`}
    >
      <span className="grid items-center gap-2" style={{ gridTemplateColumns: HOUR_ROW_COLS }}>
        <span className={`block w-2 h-2 rounded-full flex-shrink-0 ${HOUR_TONE_DOT[tone]}`} />
        <span className="min-w-0 truncate text-[13px] font-semibold text-content">{row.label}</span>
        <span className={`text-right text-[13px] font-bold tabular-nums whitespace-nowrap ${gapInk(gap, words.better)}`}>{gapText}</span>
        <span className={`text-right text-[13px] tabular-nums whitespace-nowrap ${gapInk(trans, words.better)}`}>
          {signedFigure(trans, (n) => formatBigNumber(n, 0))}
        </span>
      </span>
      <span className="block pl-4 text-[12px] text-content/95 truncate">{hourLineSays(row, words)}</span>
    </button>
  );
};

export default memo(HourRow);
