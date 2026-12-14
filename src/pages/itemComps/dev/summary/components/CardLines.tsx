// Hooks
import { useSideNames } from "../../hooks/report";

// Utils
import { SIDES } from "../../utils";
import { cardLines } from "../utils";

// Interfaces
import type { CardFigures } from "../interfaces";

// Components
import SideDot from "../../components/SideDot";
import CardRow from "./CardRow";
import CardTop from "./CardTop";

interface CardLinesProps {
  figures: CardFigures;
}

/** A card's figures: each list's headline side by side, the lines under it, then one thing named for each list. */
const CardLines = ({ figures }: CardLinesProps) => {
  const names = useSideNames();
  const { labels, sides } = figures;
  return (
    <div className="tabular-nums">
      <div className="grid grid-cols-2 gap-2 mt-1 pb-1.5 border-b border-brand_line">
        {SIDES.map((s) => (
          <div key={s} className="min-w-0">
            <span className="flex items-center gap-1.5 cc-caps text-[11px]">
              <SideDot side={s} small />
              <span className="truncate">{names[s]}</span>
            </span>
            <span className="block truncate text-[24px] font-bold leading-tight">
              {sides[s].value}
            </span>
          </div>
        ))}
      </div>
      {cardLines(figures).map((line) => (
        <CardRow key={line.label} line={line} />
      ))}
      <p className="pt-1.5 cc-caps text-[11px]">{labels.top}</p>
      {SIDES.map((s) => (
        <CardTop key={s} side={s} top={sides[s].top} none={sides[s].none} />
      ))}
    </div>
  );
};

export default CardLines;
