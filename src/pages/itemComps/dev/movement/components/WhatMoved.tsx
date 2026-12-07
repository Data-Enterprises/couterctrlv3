// Hooks
import { useItemCompsCtx } from "../../hooks";
import { useReport, useSideNames, useWeekLoad } from "../../hooks/report";

// Utils
import { SIDE_RULE, SIDES } from "../../utils";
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
  // Sorting an item into a step needs the weeks before; until they are in, the rows hold their place.
  const ready = state.prior === "in";

  return (
    <div className="text-[13px]" data-help="bridges">
      <div className={`${MOVE_COLS} pt-2.5 pb-1`}>
        <span className="text-[14px] font-bold">What moved</span>
        {SIDES.map((side) => (
          <span key={side} className={`flex items-center gap-1.5 min-w-0 pb-1.5 border-b-2 cc-caps text-[11px] ${SIDE_RULE[side]}`}>
            <SideDot side={side} small />
            <span className="truncate">{names[side]}</span>
          </span>
        ))}
      </div>
      <div className={`${MOVE_COLS} h-[26px] font-bold tabular-nums`}>
        <span>Prior {WEEKS} weeks</span>
        {SIDES.map((side) => (
          <span key={side} className="text-right">
            {ready ? amount(bridges[side].prior, metric) : "—"}
          </span>
        ))}
      </div>
      {STEPS.map((s) => (
        <button
          key={s.key}
          type="button"
          disabled={!ready}
          aria-pressed={s.key === step}
          onClick={() => onPick(s.key)}
          className={`${MOVE_COLS} pl-2.5 w-full h-10 text-left border-l-2 transition-colors ${
            s.key === step ? "cc-row-selected" : "border-transparent enabled:hover:bg-fill_soft"
          }`}
        >
          <span className="min-w-0 leading-tight">
            <span className="block truncate font-semibold">{s.label}</span>
            {ready && <span className="block text-[11px]">{plural(items.filter((i) => bucketOf(i, metric) === s.key).length, "item")}</span>}
          </span>
          {SIDES.map((side) => (
            <StepCell key={side} value={ready ? bridges[side].steps[s.key] : 0} width={ready ? stepWidth(bridges[side].steps[s.key], both) : 0} />
          ))}
        </button>
      ))}
      <div className={`${MOVE_COLS} h-[30px] border-t border-brand_line_2 font-bold tabular-nums`}>
        <span>Last {WEEKS} weeks</span>
        {SIDES.map((side) => (
          <span key={side} className="text-right">
            {amount(bridges[side].now, metric)}
          </span>
        ))}
      </div>
    </div>
  );
};

export default WhatMoved;
