// Hooks
import { useCartLoad, useCartSums } from "../../hooks/carts";
import { useSideNames } from "../../hooks/report";

// Utils
import { SIDE_FILL } from "../../../../../components-dev/compare/utils";
import { changeText, SIDES } from "../../utils";
import { dealGap } from "../../utils/carts";
import { WEEKS } from "../../utils/weeks";
import { DEAL_COLS, DEAL_ROWS, SIDE_RULE } from "../utils";

// Interfaces
import type { CartMeasure } from "../../interfaces";

// Components
import Bar from "../../../../../components-dev/skeleton/Bar";
import DealRow from "./DealRow";

interface DealTableProps {
  measure: CartMeasure;
}

/** Each list's deal baskets against its regular ones, the two lists side by side: the gap and what it was, then each with its change. */
const DealTable = ({ measure }: DealTableProps) => {
  const names = useSideNames();
  const { now, prior } = useCartSums();
  const state = useCartLoad().state.prior;

  return (
    <div className="flex-none text-[13.5px] tabular-nums">
      <div className={DEAL_COLS}>
        <span />
        {SIDES.map((s) => (
          <span
            key={s}
            className={`col-span-2 flex items-center justify-end gap-1.5 pb-[5px] border-b-2 cc-caps text-[11px] ${SIDE_RULE[s]}`}
          >
            <span className={`w-2 h-2 rounded-full ${SIDE_FILL[s]}`} />
            <span className="truncate">{names[s]}</span>
          </span>
        ))}
      </div>
      <div className={`${DEAL_COLS} h-[52px] border-b border-brand_line`}>
        <span className="font-semibold">Deal over regular</span>
        {SIDES.map((s) => {
          const gap = dealGap(measure, now[s]);
          return [
            <span
              key={`${s}-gap`}
              className={`text-right text-[21px] leading-7 font-bold ${changeText(gap?.up ?? null)}`}
            >
              {gap?.text ?? "—"}
            </span>,
            <span key={`${s}-was`} className="text-right text-[12.5px]">
              {state === "loading" ? (
                <span className="inline-flex items-center gap-1">
                  was
                  <span className="w-11">
                    <Bar />
                  </span>
                </span>
              ) : (
                state === "in" &&
                `was ${dealGap(measure, prior[s])?.text ?? "—"}`
              )}
            </span>,
          ];
        })}
      </div>
      <div
        className={`${DEAL_COLS} h-[30px] mt-1.5 rounded-md bg-fill_soft cc-caps text-[11px]`}
      >
        <span className="pl-2 truncate">
          {measure.label} {measure.sub}
        </span>
        {SIDES.flatMap((s) => [
          <span key={`${s}-now`} className="text-right">
            Last {WEEKS} weeks
          </span>,
          <span key={`${s}-vs`} className="text-right">
            Vs prior
          </span>,
        ])}
      </div>
      {DEAL_ROWS.map(({ kind, label }) => (
        <DealRow key={kind} kind={kind} label={label} measure={measure} />
      ))}
    </div>
  );
};

export default DealTable;
