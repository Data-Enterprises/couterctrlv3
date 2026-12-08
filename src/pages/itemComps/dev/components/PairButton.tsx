// Utils
import { PAIR_COLS } from "../utils";

// Interfaces
import type { PairRow } from "../interfaces";

// Components
import PairCells from "./PairCells";

interface PairButtonProps {
  row: PairRow<string>;
  selected: boolean;
  disabled?: boolean;
  onPick: () => void;
}

/** A row with a value for each list, which opens what it is about beside it. */
const PairButton = ({
  row,
  selected,
  disabled = false,
  onPick,
}: PairButtonProps) => (
  <button
    type="button"
    disabled={disabled}
    aria-pressed={selected}
    onClick={onPick}
    className={`${PAIR_COLS} pl-3 w-full h-[45px] text-left text-[13px] border-l-2 border-b border-b-line_hair last:border-b-0 transition-colors ${
      selected
        ? "cc-row-selected"
        : "border-transparent enabled:hover:bg-fill_soft"
    }`}
  >
    <PairCells row={row} />
  </button>
);

export default PairButton;
