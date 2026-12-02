// Hooks
import { memo } from "react";

// Utils
import { HOUR_ROW_COLS, HOUR_TONE_DOT, HOUR_TONE_TEXT } from "../utils";

// Interfaces
import type { HourTone, HourValues } from "../interfaces";

interface HourBarRowProps {
  label: string;
  values: HourValues;
  /** The list's biggest figure, so every row draws on one scale. */
  max: number;
  tone: HourTone;
  gapText: string;
  selected: boolean;
  onPick: () => void;
}

/** One hour of the list: its tone, the two stores' bars on one scale (navy over slate), each with its usual ticked, and the gap. */
const HourBarRow = ({ label, values: v, max, tone, gapText, selected, onPick }: HourBarRowProps) => {
  const pct = (n: number) => `${Math.min(100, (n / max) * 100)}%`;
  return (
    <button
      onClick={onPick}
      className={`w-full h-9 grid items-center text-left border-b border-b-brand_navy/15 border-l-2 transition-colors ${
        selected ? "cc-row-selected" : "border-transparent hover:bg-fill_soft"
      }`}
      style={{ gridTemplateColumns: HOUR_ROW_COLS }}
    >
      <span className="flex items-center gap-2 pl-3 text-[13px] font-semibold text-content tabular-nums">
        <span className={`w-2 h-2 rounded-full flex-shrink-0 ${HOUR_TONE_DOT[tone]}`} />
        {label}
      </span>
      <span className="flex flex-col justify-center gap-[3px] px-3 min-w-0">
        {[
          { key: "mine", value: v.mine, usual: v.mineUsual, fill: "bg-brand_navy" },
          { key: "theirs", value: v.theirs, usual: v.theirsUsual, fill: "bg-store_compare" },
        ].map((b) => (
          <span key={b.key} className="relative block h-[9px] rounded-sm bg-fill_track">
            <span className={`absolute inset-y-0 left-0 rounded-sm ${b.fill}`} style={{ width: pct(b.value) }} />
            {b.usual !== null && <span className="absolute -top-0.5 -bottom-0.5 border-l-2 border-content" style={{ left: pct(b.usual) }} />}
          </span>
        ))}
      </span>
      <span className={`pr-3 text-right text-[13px] font-bold tabular-nums whitespace-nowrap ${HOUR_TONE_TEXT[tone]}`}>{gapText}</span>
    </button>
  );
};

export default memo(HourBarRow);
