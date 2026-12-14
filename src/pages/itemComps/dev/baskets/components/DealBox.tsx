// Hooks
import { useCartLoad } from "../../hooks/carts";

// Utils
import { changeText } from "../../utils";
import { dealGap, measured, measureMoved } from "../../utils/carts";
import { WEEKS } from "../../utils/weeks";
import { DEAL_BOX_COLS, gapMoved } from "../utils";

// Interfaces
import type { Side } from "../../../../../components-dev/compare/interfaces";
import type { BasketSums, CartMeasure } from "../../interfaces";

// Components
import Bar from "../../../../../components-dev/skeleton/Bar";
import MovedText from "../../components/MovedText";
import DealLine from "./DealLine";

interface DealBoxProps {
  now: BasketSums[Side];
  prior: BasketSums[Side];
  measure: CartMeasure;
}

/** A list's deal and regular baskets and the gap between them: the last weeks, the weeks before, and the change, a line each. */
const DealBox = ({ now, prior, measure }: DealBoxProps) => {
  const state = useCartLoad().state.prior;
  const gap = dealGap(measure, now);
  const was = (text: string) =>
    state === "loading" ? <Bar h={10} /> : state === "in" ? text : "—";
  return (
    <div className="mt-2.5 px-3 pt-1.5 pb-1 rounded-lg border border-brand_line bg-fill_soft shadow-card-sm text-[12.5px] tabular-nums">
      <div className={`${DEAL_BOX_COLS} h-5 cc-caps text-[10.5px]`}>
        <span />
        <span className="text-right">Deal</span>
        <span className="text-right">Regular</span>
        <span className="text-right">Gap</span>
      </div>
      <DealLine
        label={`Last ${WEEKS} weeks`}
        cells={[
          <span className="font-semibold">{measured(measure, now.deal)}</span>,
          <span className="font-semibold">
            {measured(measure, now.regular)}
          </span>,
          <span
            className={`text-[17px] font-bold leading-[30px] ${changeText(gap?.up ?? null)}`}
          >
            {gap?.text ?? "—"}
          </span>,
        ]}
      />
      <DealLine
        label={`Prior ${WEEKS} weeks`}
        cells={[
          was(measured(measure, prior.deal)),
          was(measured(measure, prior.regular)),
          was(dealGap(measure, prior)?.text ?? "—"),
        ]}
      />
      <DealLine
        label="Change"
        last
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
          <MovedText
            change={gapMoved(measure, { now, prior }, state)}
          />,
        ]}
      />
    </div>
  );
};

export default DealBox;
