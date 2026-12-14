// Utils
import { changeText } from "../utils";

// Interfaces
import type { Moved } from "../interfaces";

// Components
import Bar from "../../../../components-dev/skeleton/Bar";

interface MovedTextProps {
  change: Moved;
}

/** A change on the prior weeks in the colour of its direction, or a bar in its place while they load. */
const MovedText = ({ change }: MovedTextProps) =>
  change === "loading" ? (
    <span className="inline-block align-middle w-10">
      <Bar h={10} />
    </span>
  ) : change ? (
    <span
      className={`font-semibold whitespace-nowrap tabular-nums ${changeText(change.up)}`}
    >
      {change.text}
    </span>
  ) : null;

export default MovedText;
