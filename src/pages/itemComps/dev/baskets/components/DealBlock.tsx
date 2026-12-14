// Hooks
import { useCartSums } from "../../hooks/carts";
import { useSideNames } from "../../hooks/report";

// Utils
import { changeText } from "../../utils";
import { dealGap } from "../../utils/carts";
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

/** One list's deal baskets against its regular ones: the gap as a headline, then the two side by side. */
const DealBlock = ({ side, measure }: DealBlockProps) => {
  const names = useSideNames();
  const { now, prior } = useCartSums();
  const gap = dealGap(measure, now[side]);

  return (
    <div className="min-w-0">
      <span
        className={`flex items-center gap-1.5 pb-[5px] border-b-2 cc-caps text-[11px] leading-4 ${SIDE_RULE[side]}`}
      >
        <SideDot side={side} small />
        <span className="truncate">{names[side]}</span>
      </span>
      <p className="flex items-baseline gap-1.5 pt-2 text-[13.5px] whitespace-nowrap tabular-nums">
        <span
          className={`text-[20px] font-bold leading-7 ${changeText(gap?.up ?? null)}`}
        >
          {gap?.text ?? "—"}
        </span>
        on deal vs regular
      </p>
      <DealBox now={now[side]} prior={prior[side]} measure={measure} />
    </div>
  );
};

export default DealBlock;
