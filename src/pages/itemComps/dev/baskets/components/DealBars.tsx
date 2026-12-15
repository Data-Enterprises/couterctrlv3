// Hooks
import { useCartLoad, useCartSums } from "../../hooks/carts";

// Utils
import { measured } from "../../utils/carts";
import {
  barHeight,
  DEAL_BAR,
  DEAL_BOX_COLS,
  DEAL_ROWS,
  dealTop,
  PRIOR_BAR,
} from "../utils";

// Interfaces
import type { Side } from "../../../../../components-dev/compare/interfaces";
import type { CartMeasure } from "../../interfaces";

// Components
import DealCorner from "./DealCorner";

interface DealBarsProps {
  side: Side;
  measure: CartMeasure;
}

/**
 * The deal box's head: the list's share of baskets on deal at the left, then over each column
 * its last weeks as a bar with its figure, beside a pale bar for the weeks before. Both lists
 * share one scale.
 */
const DealBars = ({ side, measure }: DealBarsProps) => {
  const { now, prior } = useCartSums();
  const priorIn = useCartLoad().state.prior === "in";
  const top = priorIn ? dealTop(measure, now, prior) : dealTop(measure, now);
  return (
    <div className={`${DEAL_BOX_COLS} items-stretch min-h-[68px] pt-1`}>
      <DealCorner side={side} sums={now[side]} />
      {DEAL_ROWS.map(({ kind }) => {
        const sums = now[side][kind];
        const value = measure.of(sums);
        const was = priorIn ? measure.of(prior[side][kind]) : null;
        return (
          <span
            key={kind}
            className="h-full flex items-end justify-end gap-[3px] pr-1 border-b border-line_strong"
          >
            <span
              data-prior={kind}
              className={`w-2.5 rounded-t-[2px] border border-b-0 ${was ? PRIOR_BAR[side] : "border-transparent"}`}
              style={{ height: barHeight(was, top) }}
            />
            <span className="flex flex-col items-center">
              <span className="text-[11px] font-semibold leading-4 whitespace-nowrap">
                {measured(measure, sums)}
              </span>
              <span
                data-bar={kind}
                className={`w-5 rounded-t-[3px] origin-bottom motion-safe:animate-grow-y motion-safe:transition-[height] motion-safe:duration-500 motion-safe:ease-out ${value ? "min-h-[2px]" : ""} ${DEAL_BAR[side][kind]}`}
                style={{ height: barHeight(value, top) }}
              />
            </span>
          </span>
        );
      })}
    </div>
  );
};

export default DealBars;
