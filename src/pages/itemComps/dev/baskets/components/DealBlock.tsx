// Hooks
import { useCartSums } from "../../hooks/carts";
import { useSideNames } from "../../hooks/report";

// Utils
import { SIDE_RULE } from "../utils";

// Interfaces
import type { Side } from "../../../../../components-dev/compare/interfaces";
import type { CartMeasure } from "../../interfaces";

// Components
import SideDot from "../../components/SideDot";
import DealBox from "./DealBox";

interface DealBlockProps {
  side: Side;
  measure: CartMeasure;
}

/** One list's deal baskets against its regular ones, under its name. */
const DealBlock = ({ side, measure }: DealBlockProps) => {
  const names = useSideNames();
  const { now, prior } = useCartSums();
  return (
    <div className="min-w-0">
      <span
        className={`flex items-center gap-1.5 pb-[5px] border-b-2 cc-caps text-[11px] leading-4 ${SIDE_RULE[side]}`}
      >
        <SideDot side={side} small />
        <span className="truncate">{names[side]}</span>
      </span>
      <DealBox now={now[side]} prior={prior[side]} measure={measure} />
    </div>
  );
};

export default DealBlock;
