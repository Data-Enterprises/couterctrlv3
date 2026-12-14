// Utils
import { changePill } from "../../utils";
import { SIDE_CELL } from "../utils";

// Interfaces
import type { Side } from "../../../../../components-dev/compare/interfaces";
import type { CardBlock } from "../interfaces";

// Components
import Bar from "../../../../../components-dev/skeleton/Bar";

interface ListFigureProps {
  side: Side;
  block: CardBlock;
}

/** One list's headline figure, with its change as a tag and what it was under it. */
const ListFigure = ({ side, block: { value, change, was } }: ListFigureProps) => (
  <div className={SIDE_CELL[side]}>
    <span className="block truncate text-[24px] font-bold leading-[30px]">
      {value}
    </span>
    <p className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 whitespace-nowrap">
      {change === "loading" ? (
        <>
          <span className="w-12">
            <Bar h={18} />
          </span>
          was
          <span className="w-11">
            <Bar />
          </span>
        </>
      ) : (
        <>
          {change && (
            <span className={`text-[11px] cc-tag ${changePill(change.up)}`}>
              {change.text}
            </span>
          )}
          {was}
        </>
      )}
    </p>
  </div>
);

export default ListFigure;
