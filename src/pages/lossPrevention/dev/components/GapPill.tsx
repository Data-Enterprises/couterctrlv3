// Utils
import { gapTone } from "../utils/compare";

interface GapPillProps {
  gap: number | null;
  text: string;
  /** A narrower pill, for a list with less room (Types compare). */
  narrow?: boolean;
}

/** A gap to the open store as Sales draws one on its Compare tab: the pill carries direction only; no gap is grey. */
const GapPill = ({ gap, text, narrow = false }: GapPillProps) => (
  <span className="flex justify-start">
    <span
      className={`text-[13px] font-semibold px-1.5 py-1 rounded text-center whitespace-nowrap ${narrow ? "min-w-[96px]" : "min-w-[112px]"} ${gapTone(gap)}`}
    >
      {text}
    </span>
  </span>
);

export default GapPill;
