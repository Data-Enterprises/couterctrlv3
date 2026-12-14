// Utils
import { changeText } from "../../utils";

// Interfaces
import type { StoreSide } from "../interfaces";

// Components
import MovedText from "../../components/MovedText";

interface StoreGapProps {
  cell: StoreSide;
}

/** One list at a store: its deal over regular gap, then its deal and regular carts with their changes. The second list is ruled off from the first. */
const StoreGap = ({ cell }: StoreGapProps) => (
  <div
    className={`self-stretch min-w-0 flex flex-col justify-center items-end px-3 whitespace-nowrap ${cell.side === "B" ? "border-l border-brand_line" : ""}`}
  >
    <span
      className={`text-[16px] font-bold leading-5 ${changeText(cell.gap?.up ?? null)}`}
    >
      {cell.gap?.text ?? "—"}
    </span>
    <span className="text-[12px]">
      Deal <span className="font-semibold">{cell.deal.value}</span>{" "}
      <MovedText change={cell.deal.change} /> | Reg{" "}
      <span className="font-semibold">{cell.regular.value}</span>{" "}
      <MovedText change={cell.regular.change} />
    </span>
  </div>
);

export default StoreGap;
