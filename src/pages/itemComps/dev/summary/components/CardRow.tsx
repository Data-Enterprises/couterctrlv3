// Utils
import { changeText, SIDES } from "../../utils";
import { LINE_COLS } from "../utils";

// Interfaces
import type { CardLine } from "../interfaces";

// Components
import Bar from "../../../../../components-dev/skeleton/Bar";

interface CardRowProps {
  line: CardLine;
}

/** One line of a card: what it is, then each list's figure in the colour of its direction. */
const CardRow = ({ line: { label, cells } }: CardRowProps) => (
  <div className={`${LINE_COLS} py-[3px] text-[13.5px] border-b border-line_hair`}>
    <span className="truncate">{label}</span>
    {SIDES.map((s) => {
      const cell = cells[s];
      return cell === "loading" ? (
        <span key={s} className="flex items-center">
          <Bar h={10} />
        </span>
      ) : (
        <span
          key={s}
          className={`truncate text-right font-semibold ${cell ? changeText(cell.up) : ""}`}
          title={cell?.text}
        >
          {cell ? cell.text : "—"}
        </span>
      );
    })}
  </div>
);

export default CardRow;
