// Hooks
import { useCartSums } from "../../hooks/carts";

// Utils
import { measured } from "../../utils/carts";
import { barHeight, DEAL_BAR, DEAL_BOX_COLS, DEAL_ROWS, dealTop } from "../utils";

// Interfaces
import type { Side } from "../../../../../components-dev/compare/interfaces";
import type { CartMeasure } from "../../interfaces";

interface DealBarsProps {
  side: Side;
  measure: CartMeasure;
}

/** A list's deal and regular figures for the last weeks as two upright bars, each with its figure, over their columns, on the slide's one scale. */
const DealBars = ({ side, measure }: DealBarsProps) => {
  const { now } = useCartSums();
  const top = dealTop(measure, now);
  return (
    <div className={`${DEAL_BOX_COLS} h-[72px] pt-2`}>
      <span />
      {DEAL_ROWS.map(({ kind }) => {
        const sums = now[side][kind];
        const value = measure.of(sums);
        return (
          <span
            key={kind}
            className="h-full flex flex-col items-end justify-end border-b border-line_strong"
          >
            <span className="text-[11px] font-semibold leading-4 whitespace-nowrap">
              {measured(measure, sums)}
            </span>
            <span
              data-bar={kind}
              className={`w-7 mr-1.5 rounded-t-[3px] origin-bottom motion-safe:animate-grow-y motion-safe:transition-[height] motion-safe:duration-500 motion-safe:ease-out ${value ? "min-h-[2px]" : ""} ${DEAL_BAR[side][kind]}`}
              style={{ height: barHeight(value, top) }}
            />
          </span>
        );
      })}
    </div>
  );
};

export default DealBars;
