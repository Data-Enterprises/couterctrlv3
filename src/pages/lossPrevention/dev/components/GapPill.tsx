// Utils
import { gapTone } from "../utils/compare";

interface GapPillProps {
  gap: number | null;
  text: string;
}

/** A gap to the open store as Sales draws one on its Compare tab: the pill carries direction only; no gap is grey. */
const GapPill = ({ gap, text }: GapPillProps) => (
  <span className="flex justify-start">
    <span
      className={`text-[13px] font-semibold px-1.5 py-1 rounded text-center whitespace-nowrap min-w-[112px] ${gapTone(gap)}`}
    >
      {text}
    </span>
  </span>
);

export default GapPill;
