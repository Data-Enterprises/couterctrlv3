// Hooks
import { useCartLoad, useCartSums } from "../../hooks/carts";
import { useSideNames } from "../../hooks/report";

// Utils
import { changeText } from "../../utils";
import { dealGap } from "../../utils/carts";
import { DEAL_ROWS } from "../utils";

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

/** One list's deal baskets against its regular ones: the gap and what it was, then the two side by side, each with its change. */
const DealBlock = ({ side, measure }: DealBlockProps) => {
  const names = useSideNames();
  const { now, prior } = useCartSums();
  const state = useCartLoad().state.prior;
  const gap = dealGap(measure, now[side]);

  return (
    <div className="min-w-0 text-[13px] tabular-nums">
      <span className="flex items-center gap-1.5 cc-caps text-[11px] leading-4">
        <SideDot side={side} small />
        <span className="truncate">{names[side]} deal vs regular</span>
      </span>
      <p className="flex items-center gap-2 whitespace-nowrap">
        <span
          className={`text-[24px] font-bold leading-[30px] ${changeText(gap?.up ?? null)}`}
        >
          {gap?.text ?? "—"}
        </span>
        {state === "loading" ? (
          <span className="ml-auto flex items-center gap-1">
            was
            <span className="w-11">
              <Bar />
            </span>
          </span>
        ) : (
          state === "in" && (
            <span className="ml-auto">
              was {dealGap(measure, prior[side])?.text ?? "—"}
            </span>
          )
        )}
      </p>
      <div className="grid grid-cols-2 mt-1.5 rounded-lg border border-brand_line bg-custom-white">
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
