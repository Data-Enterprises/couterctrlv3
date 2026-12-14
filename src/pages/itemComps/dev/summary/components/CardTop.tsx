// Interfaces
import type { Side } from "../../../../../components-dev/compare/interfaces";
import type { CardBlock } from "../interfaces";

// Components
import Bar from "../../../../../components-dev/skeleton/Bar";
import SideDot from "../../components/SideDot";

interface CardTopProps {
  side: Side;
  top: CardBlock["top"];
  none: string;
}

/** The one thing a card names for a list, with its figure, or why there is none. */
const CardTop = ({ side, top, none }: CardTopProps) => (
  <p className="flex items-center gap-2 pt-0.5 text-[13.5px]">
    <SideDot side={side} small />
    {top === "loading" ? (
      <span className="flex-1">
        <Bar w="80%" h={10} />
      </span>
    ) : (
      <>
        <span
          className={`flex-1 truncate ${top ? "font-semibold" : ""}`}
          title={top?.name}
        >
          {top?.name ?? none}
        </span>
        <span>{top?.value}</span>
      </>
    )}
  </p>
);

export default CardTop;
