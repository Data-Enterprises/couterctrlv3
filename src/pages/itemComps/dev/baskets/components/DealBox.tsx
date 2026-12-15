// Hooks
import { useCartLoad } from "../../hooks/carts";

// Utils
import { measured, measureMoved } from "../../utils/carts";
import { amount } from "../../utils/format";
import { WEEKS } from "../../utils/weeks";
import { DEAL_BOX_COLS } from "../utils";

// Interfaces
import type { Side } from "../../../../../components-dev/compare/interfaces";
import type { BasketSums, CartMeasure } from "../../interfaces";

// Components
import Bar from "../../../../../components-dev/skeleton/Bar";
import DealBars from "./DealBars";
import MovedText from "../../components/MovedText";
import DealLine from "./DealLine";

interface DealBoxProps {
  side: Side;
  now: BasketSums[Side];
  prior: BasketSums[Side];
  measure: CartMeasure;
}

/** A list's deal and regular baskets as two columns under a bar each: the last weeks, the weeks before, the change, and how many baskets each is from. */
const DealBox = ({ side, now, prior, measure }: DealBoxProps) => {
  const state = useCartLoad().state.prior;
  const was = (text: string) =>
    state === "loading" ? <Bar h={10} /> : state === "in" ? text : "—";
  return (
    <div className="mt-2 px-3 pt-1.5 pb-1 rounded-lg border border-brand_line bg-fill_muted shadow-card-sm text-[12.5px] tabular-nums">
      <DealBars side={side} measure={measure} />
      <div className={`${DEAL_BOX_COLS} h-5 cc-caps text-[10.5px]`}>
        <span />
        <span className="text-right">Deal</span>
        <span className="text-right">Regular</span>
      </div>
      <DealLine
        label={`Last ${WEEKS} weeks`}
        cells={[
          <span className="font-semibold">{measured(measure, now.deal)}</span>,
          <span className="font-semibold">
            {measured(measure, now.regular)}
          </span>,
        ]}
      />
      <DealLine
        label={`Prior ${WEEKS} weeks`}
        cells={[
          was(measured(measure, prior.deal)),
          was(measured(measure, prior.regular)),
        ]}
      />
      <DealLine
        label="Change"
        cells={[
          <MovedText
            change={measureMoved(
              measure,
              { now: now.deal, prior: prior.deal },
              state,
            )}
          />,
          <MovedText
            change={measureMoved(
              measure,
              { now: now.regular, prior: prior.regular },
              state,
            )}
          />,
        ]}
      />
      <DealLine
        label="Baskets"
        last
        cells={[
          amount(now.deal.carts, "qty"),
          amount(now.regular.carts, "qty"),
        ]}
      />
    </div>
  );
};

export default DealBox;
