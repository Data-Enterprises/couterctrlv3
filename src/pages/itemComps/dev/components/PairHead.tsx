// Hooks
import { useSideNames } from "../hooks/report";

// Utils
import { PAIR_COLS, SIDES } from "../utils";

// Components
import SideDot from "./SideDot";

interface PairHeadProps {
  label?: string;
}

/** The headings over pair rows: each list's name and colour. */
const PairHead = ({ label }: PairHeadProps) => {
  const names = useSideNames();
  return (
    <div
      className={`${PAIR_COLS} flex-shrink-0 py-1.5 border-b border-line_hair cc-caps text-[11px]`}
    >
      <span>{label}</span>
      {SIDES.map((side) => (
        <span
          key={side}
          className="flex items-center justify-end gap-1.5 min-w-0"
        >
          <SideDot side={side} small />
          <span className="truncate">{names[side]}</span>
        </span>
      ))}
    </div>
  );
};

export default PairHead;
