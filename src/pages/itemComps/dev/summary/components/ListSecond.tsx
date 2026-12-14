// Utils
import { SIDE_CELL } from "../utils";

// Interfaces
import type { Side } from "../../../../../components-dev/compare/interfaces";
import type { CardBlock } from "../interfaces";

// Components
import MovedText from "../../components/MovedText";

interface ListSecondProps {
  side: Side;
  second: CardBlock["second"];
}

/** One list's second figure and its change. Empty where the list has none, so the row still lines up. */
const ListSecond = ({ side, second }: ListSecondProps) => (
  <p className={`flex flex-wrap items-center gap-x-2 ${SIDE_CELL[side]}`}>
    {second && (
      <>
        <strong className="font-semibold">{second.value}</strong>
        <MovedText change={second.change} />
      </>
    )}
  </p>
);

export default ListSecond;
