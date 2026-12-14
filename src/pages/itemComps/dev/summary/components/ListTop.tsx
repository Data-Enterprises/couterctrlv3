// Utils
import { SIDE_CELL } from "../utils";

// Interfaces
import type { Side } from "../../../../../components-dev/compare/interfaces";
import type { CardBlock } from "../interfaces";

// Components
import Bar from "../../../../../components-dev/skeleton/Bar";

interface ListTopProps {
  side: Side;
  top: CardBlock["top"];
  none: string;
}

/** The one thing a list's card names, with its figure under it, or why there is none. */
const ListTop = ({ side, top, none }: ListTopProps) => (
  <div className={SIDE_CELL[side]}>
    {top === "loading" ? (
      <div className="flex flex-col gap-2 py-1">
        <Bar w="80%" h={10} />
        <Bar w="40%" h={10} />
      </div>
    ) : top ? (
      <>
        <p className="truncate font-semibold" title={top.name}>
          {top.name}
        </p>
        <p>{top.value}</p>
      </>
    ) : (
      <p>{none}</p>
    )}
  </div>
);

export default ListTop;
