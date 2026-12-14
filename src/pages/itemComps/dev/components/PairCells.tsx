// Utils
import { changeText, SIDES } from "../utils";

// Interfaces
import type { PairRow } from "../interfaces";

// Components
import ValueOver from "./ValueOver";

interface PairCellsProps {
  row: PairRow<string>;
}

/** What a pair row says: its label over a line, then a value for each list, over its change where it has one. */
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
          className={`text-[14px] ${value ? changeText(value.up) : ""}`}
        >
          <ValueOver change={value ? row.changes?.[side] : undefined}>
            {value?.text ?? "—"}
          </ValueOver>
        </span>
      );
    })}
  </>
);

export default PairCells;
