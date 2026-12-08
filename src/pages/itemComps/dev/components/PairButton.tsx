// Utils
import { changeText, PAIR_COLS, SIDES } from "../utils";

// Interfaces
import type { PairRow } from "../interfaces";

interface PairButtonProps {
  row: PairRow<string>;
  selected: boolean;
  disabled?: boolean;
  onPick: () => void;
}

/** A row with a value for each list, which opens what it is about beside it. */
const PairButton = ({ row, selected, disabled = false, onPick }: PairButtonProps) => (
  <button
    type="button"
    disabled={disabled}
    aria-pressed={selected}
    onClick={onPick}
    className={`${PAIR_COLS} pl-3 w-full h-[45px] text-left text-[13px] border-l-2 border-b border-b-line_hair last:border-b-0 transition-colors ${
      selected ? "cc-row-selected" : "border-transparent enabled:hover:bg-fill_soft"
    }`}
  >
    <span className="min-w-0 leading-tight">
      <span className="block truncate font-semibold">{row.label}</span>
      {row.sub && <span className="block text-[11px]">{row.sub}</span>}
    </span>
    {SIDES.map((side) => {
      const value = row.values[side];
      return (
        <span key={side} className={`text-right text-[14px] font-semibold tabular-nums ${value ? changeText(value.up) : ""}`}>
          {value?.text ?? "—"}
        </span>
      );
    })}
  </button>
);

export default PairButton;
