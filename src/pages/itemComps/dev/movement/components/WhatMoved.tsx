// Hooks
import { useItemCompsCtx } from "../../hooks";
import { useReport, useSideNames, useWeekLoad } from "../../hooks/report";

// Utils
import { CARD, SIDE_RULE, SIDES } from "../../utils";
import { amount } from "../../utils/format";
import { plural } from "../../utils/lists";
import { bucketOf } from "../../utils/report";
import { WEEKS } from "../../utils/weeks";
import { bridgeOf, MOVE_COLS, STEPS, stepWidth } from "../utils";

// Interfaces
import type { Bucket } from "../../interfaces";

// Components
import SideDot from "../../components/SideDot";
import StepCell from "./StepCell";

interface WhatMovedProps {
  step: Bucket;
  onPick: (step: Bucket) => void;
}

/** How each list got from the weeks before to these weeks, a row for each step. A step opens its items. */
const WhatMoved = ({ step, onPick }: WhatMovedProps) => {
  const { metric } = useItemCompsCtx();
  const { items } = useReport();
  const { state } = useWeekLoad();
  const names = useSideNames();
  const bridges = { A: bridgeOf(items, "A", metric), B: bridgeOf(items, "B", metric) };
  const both = [bridges.A, bridges.B];

  return (
    <div className={`flex flex-col pb-2 text-[13px] text-content ${CARD}`} data-help="bridges">
      <div className="flex items-baseline gap-2 px-3.5 pt-3 pb-2">
        <span className="text-[14px] font-bold">What moved</span>
        <span className="text-[12px]">
          prior {WEEKS} weeks → last {WEEKS} weeks
        </span>
      </div>
      {state.prior !== "in" ? (
        <p className="flex-1 min-h-[228px] flex items-center justify-center font-medium">
          {state.prior === "loading" ? `Loading the prior ${WEEKS} weeks` : `The prior ${WEEKS} weeks didn't load`}
        </p>
      ) : (
        <>
          <div className={`${MOVE_COLS} pb-1 cc-caps text-[11px]`}>
            <span />
            {SIDES.map((side) => (
              <span key={side} className={`flex items-center gap-1.5 min-w-0 pb-1.5 border-b-2 ${SIDE_RULE[side]}`}>
                <SideDot side={side} small />
                <span className="truncate">{names[side]}</span>
              </span>
            ))}
          </div>
          <div className={`${MOVE_COLS} h-[38px] font-bold tabular-nums`}>
            <span>Prior {WEEKS} weeks</span>
            {SIDES.map((side) => (
              <span key={side} className="w-[68px] text-right">
                {amount(bridges[side].prior, metric)}
              </span>
            ))}
          </div>
          {STEPS.map((s) => (
            <button
              key={s.key}
              type="button"
              aria-pressed={s.key === step}
              onClick={() => onPick(s.key)}
              className={`${MOVE_COLS} pl-3 h-[38px] text-left border-l-2 transition-colors ${
                s.key === step ? "cc-row-selected" : "border-transparent hover:bg-fill_soft"
              }`}
            >
              <span className="truncate font-medium">
                {s.label} | {plural(items.filter((i) => bucketOf(i, metric) === s.key).length, "item")}
              </span>
              {SIDES.map((side) => (
                <StepCell key={side} value={bridges[side].steps[s.key]} width={stepWidth(bridges[side].steps[s.key], both)} />
              ))}
            </button>
          ))}
          <div className={`${MOVE_COLS} h-[38px] border-t border-brand_line_2 font-bold tabular-nums`}>
            <span>Last {WEEKS} weeks</span>
            {SIDES.map((side) => (
              <span key={side} className="w-[68px] text-right">
                {amount(bridges[side].now, metric)}
              </span>
            ))}
          </div>
        </>
      )}
    </div>
  );
};

export default WhatMoved;
