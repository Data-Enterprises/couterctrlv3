// Hooks
import { useSideNames } from "../../hooks/report";

// Utils
import { changeText, SIDES } from "../../utils";
import { LINE_COLS } from "../utils";

// Interfaces
import type { CardFigures } from "../interfaces";

// Components
import SideDot from "../../components/SideDot";

interface CardLinesProps {
  figures: CardFigures;
}

/** A card's figures: each list's headline, the lines under it, then one thing named for each list. */
const CardLines = ({
  figures: { hero, heroSub, rows, caption, tops, none },
}: CardLinesProps) => {
  const names = useSideNames();
  return (
    <div className="tabular-nums">
      <div className="grid grid-cols-2 gap-2 mt-1">
        {SIDES.map((s) => (
          <div key={s} className="min-w-0">
            <span className="flex items-center gap-1.5 cc-caps text-[11px]">
              <SideDot side={s} small />
              <span className="truncate">{names[s]}</span>
            </span>
            <span className="block text-[24px] font-bold leading-tight">
              {hero[s]}
            </span>
          </div>
        ))}
      </div>
      <p className="truncate pb-1.5 text-[13px] border-b border-brand_line">
        {heroSub}
      </p>
      {rows.map((r) => (
        <div
          key={r.label}
          className={`${LINE_COLS} py-1 text-[13px] border-b border-line_hair`}
        >
          <span className="truncate">{r.label}</span>
          {SIDES.map((s) => (
            <span
              key={s}
              className={`text-right font-semibold ${changeText(r.values[s].up)}`}
            >
              {r.values[s].text}
            </span>
          ))}
        </div>
      ))}
      <p className="pt-1.5 cc-caps text-[11px]">{caption}</p>
      {SIDES.map((s) => (
        <p key={s} className="flex items-center gap-2 pt-0.5 text-[13px]">
          <SideDot side={s} small />
          <span
            className={`flex-1 truncate ${tops[s] ? "font-semibold" : ""}`}
            title={tops[s]?.name}
          >
            {tops[s]?.name ?? none}
          </span>
          <span>{tops[s]?.value}</span>
        </p>
      ))}
    </div>
  );
};

export default CardLines;
