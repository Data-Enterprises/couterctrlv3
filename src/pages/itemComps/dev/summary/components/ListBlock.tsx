// Hooks
import { useSideNames } from "../../hooks/report";

// Utils
import { changePill } from "../../utils";

// Interfaces
import type { Side } from "../../../../../components-dev/compare/interfaces";
import type { CardBlock } from "../interfaces";

// Components
import Bar from "../../../../../components-dev/skeleton/Bar";
import MovedText from "../../components/MovedText";
import SideDot from "../../components/SideDot";

interface ListBlockProps {
  side: Side;
  block: CardBlock;
}

/** One list on a card: its figure with the change as a tag and what it was, then a line for the second figure and one for the thing named. */
const ListBlock = ({
  side,
  block: { value, change, was, second, top, none },
}: ListBlockProps) => {
  const names = useSideNames();
  return (
    <div className="pt-[7px] pb-2 border-t border-brand_line first:border-t-0 text-[13px] leading-5 tabular-nums">
      <span className="flex items-center gap-1.5 cc-caps text-[11px] leading-4">
        <SideDot side={side} small />
        <span className="truncate">{names[side]}</span>
      </span>
      <p className="flex items-center gap-2 whitespace-nowrap">
        <span className="text-[24px] font-bold leading-[30px]">{value}</span>
        {change === "loading" ? (
          <span className="w-12">
            <Bar h={18} />
          </span>
        ) : (
          change && (
            <span className={`text-[11px] cc-tag ${changePill(change.up)}`}>
              {change.text}
            </span>
          )
        )}
        {change === "loading" ? (
          <span className="ml-auto flex items-center gap-1">
            was
            <span className="w-11">
              <Bar />
            </span>
          </span>
        ) : (
          <span className="ml-auto">{was}</span>
        )}
      </p>
      {second && (
        <p className="flex justify-between gap-2">
          <span className="truncate">
            <strong className="font-semibold">{second.value}</strong>{" "}
            {second.words}
          </span>
          <MovedText change={second.change} />
        </p>
      )}
      {top === "loading" ? (
        <p className="h-5 flex items-center">
          <Bar w="72%" h={10} />
        </p>
      ) : top ? (
        <p className="flex justify-between gap-2">
          <span className="truncate" title={top.name}>
            {top.word} <strong className="font-semibold">{top.name}</strong>
          </span>
          <span className="flex-shrink-0">{top.value}</span>
        </p>
      ) : (
        <p className="truncate">{none}</p>
      )}
    </div>
  );
};

export default ListBlock;
