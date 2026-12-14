// Hooks
import { useSideNames } from "../../hooks/report";

// Utils
import { SIDES } from "../../utils";
import { CARD_CAPTION, SIDE_CELL } from "../utils";

// Interfaces
import type { CardFigures } from "../interfaces";

// Components
import SideDot from "../../components/SideDot";
import ListFigure from "./ListFigure";
import ListSecond from "./ListSecond";
import ListTop from "./ListTop";

interface SideBySideProps {
  figures: CardFigures;
}

/** A card's figures with the two lists side by side, so each line reads straight across. */
const SideBySide = ({ figures: { captions, sides } }: SideBySideProps) => {
  const names = useSideNames();
  return (
    <div className="grid grid-cols-2 pt-1 pb-2 text-[13px] leading-5 tabular-nums">
      {SIDES.map((s) => (
        <span
          key={s}
          className={`flex items-center gap-1.5 cc-caps text-[11px] leading-4 ${SIDE_CELL[s]}`}
        >
          <SideDot side={s} small />
          <span className="truncate">{names[s]}</span>
        </span>
      ))}
      {SIDES.map((s) => (
        <ListFigure key={s} side={s} block={sides[s]} />
      ))}
      <p className={CARD_CAPTION}>{captions.second}</p>
      {SIDES.map((s) => (
        <ListSecond key={s} side={s} second={sides[s].second} />
      ))}
      <p className={CARD_CAPTION}>{captions.top}</p>
      {SIDES.map((s) => (
        <ListTop key={s} side={s} top={sides[s].top} none={sides[s].none} />
      ))}
    </div>
  );
};

export default SideBySide;
