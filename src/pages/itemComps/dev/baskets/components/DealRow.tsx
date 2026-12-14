// Hooks
import { useCartLoad, useCartSums } from "../../hooks/carts";

// Utils
import { SIDES } from "../../utils";
import { measured, measureMoved } from "../../utils/carts";
import { DEAL_COLS } from "../utils";

// Interfaces
import type { CartMeasure } from "../../interfaces";

// Components
import MovedText from "../../components/MovedText";

interface DealRowProps {
  kind: "deal" | "regular";
  label: string;
  measure: CartMeasure;
}

/** One line of the deal table: deal or regular baskets, each list's figure and its change on the weeks before. */
const DealRow = ({ kind, label, measure }: DealRowProps) => {
  const { now, prior } = useCartSums();
  const state = useCartLoad().state.prior;
  return (
    <div
      className={`${DEAL_COLS} h-8 border-b border-line_hair last:border-b-0`}
    >
      <span className="pl-2 truncate">{label}</span>
      {SIDES.flatMap((s) => [
        <span key={`${s}-now`} className="text-right font-semibold">
          {measured(measure, now[s][kind])}
        </span>,
        <span key={`${s}-vs`} className="text-right text-[13px]">
          <MovedText
            change={measureMoved(
              measure,
              { now: now[s][kind], prior: prior[s][kind] },
              state,
            )}
          />
        </span>,
      ])}
    </div>
  );
};

export default DealRow;
