// Utils
import { changeText, SIDES } from "../utils";

// Interfaces
import type { PairRow } from "../interfaces";

interface PairCellsProps {
  row: PairRow<string>;
}

/** What a pair row says: its label over a line, then a value for each list. */
const PairCells = ({ row }: PairCellsProps) => (
  <>
    <span className="min-w-0 leading-tight">
      <span className="block truncate font-semibold">{row.label}</span>
      {row.sub && <span className="block text-[11px]">{row.sub}</span>}
    </span>
    {SIDES.map((side) => {
      const value = row.values[side];
      return (
        <span
          key={side}
          className={`text-right text-[14px] font-semibold tabular-nums ${value ? changeText(value.up) : ""}`}
        >
          {value?.text ?? "—"}
        </span>
      );
    })}
  </>
);

export default PairCells;
