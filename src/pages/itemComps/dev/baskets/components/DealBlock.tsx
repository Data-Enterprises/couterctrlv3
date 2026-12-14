// Hooks
import { useCartLoad, useCartSums } from "../../hooks/carts";
import { useSideNames } from "../../hooks/report";

// Utils
import { changeText } from "../../utils";
import { dealGap } from "../../utils/carts";
import { WEEKS } from "../../utils/weeks";
import { DEAL_ROWS, SIDE_RULE } from "../utils";

// Interfaces
import type { Side } from "../../../../../components-dev/compare/interfaces";
import type { CartMeasure } from "../../interfaces";

// Components
import Bar from "../../../../../components-dev/skeleton/Bar";
import SideDot from "../../components/SideDot";
import DealCell from "./DealCell";

interface DealBlockProps {
  side: Side;
  measure: CartMeasure;
}

/** One list's deal baskets against its regular ones: the gap and what it was, then the two side by side, each with its figure and change. */
const DealBlock = ({ side, measure }: DealBlockProps) => {
  const names = useSideNames();
  const { now, prior } = useCartSums();
  const state = useCartLoad().state.prior;
  const gap = dealGap(measure, now[side]);

  return (
    <div className="min-w-0 text-[13.5px] tabular-nums">
      <span
        className={`flex items-center gap-1.5 pb-[5px] border-b-2 cc-caps text-[11px] leading-4 ${SIDE_RULE[side]}`}
      >
        <SideDot side={side} small />
        <span className="truncate">{names[side]}</span>
      </span>
      <div className="flex items-center gap-2 h-11">
        <span className="font-semibold">Deal over regular</span>
        <span
          className={`ml-auto text-[21px] font-bold leading-7 ${changeText(gap?.up ?? null)}`}
        >
          {gap?.text ?? "—"}
        </span>
      </div>
      <div className="flex items-center justify-between h-6 -mt-1 text-[12.5px]">
        <span>Prior {WEEKS} weeks</span>
        {state === "loading" ? (
          <span className="w-11">
            <Bar />
          </span>
        ) : (
          <span>
            {state === "in"
              ? (dealGap(measure, prior[side])?.text ?? "—")
              : "—"}
          </span>
        )}
      </div>
      <div className="grid grid-cols-2 mt-1.5 rounded-lg border border-brand_line bg-fill_soft">
        {DEAL_ROWS.map(({ kind, label }) => (
          <DealCell
            key={kind}
            label={label}
            now={now[side][kind]}
            prior={prior[side][kind]}
            measure={measure}
          />
        ))}
      </div>
    </div>
  );
};

export default DealBlock;
