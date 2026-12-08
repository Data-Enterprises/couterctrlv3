// Hooks
import { useItemCompsCtx } from "../../hooks";
import { useReport, useSideNames, useWeekLoad } from "../../hooks/report";

// Utils
import { CARD, changeText, SIDES } from "../../utils";
import { signedAmount } from "../../utils/format";
import { plural } from "../../utils/lists";
import { bucketOf } from "../../utils/report";
import { WEEKS } from "../../utils/weeks";
import { MOVE_COLS, STEPS, stepsOf } from "../utils";

// Interfaces
import type { Bucket } from "../../interfaces";

// Components
import SideDot from "../../components/SideDot";

interface WhatMovedProps {
  step: Bucket;
  onPick: (step: Bucket) => void;
}

/** What each step did to each list since the weeks before. A step opens its items. */
const WhatMoved = ({ step, onPick }: WhatMovedProps) => {
  const { metric } = useItemCompsCtx();
  const { items } = useReport();
  const { state } = useWeekLoad();
  const names = useSideNames();
  const steps = { A: stepsOf(items, "A", metric), B: stepsOf(items, "B", metric) };
  // Sorting an item into a step needs the weeks before; until they are in, the rows hold their place.
  const ready = state.prior === "in";

  return (
    <div className={`flex-shrink-0 overflow-hidden text-content ${CARD}`} data-help="bridges">
      <div className="flex items-baseline gap-2 px-3.5 pt-2.5">
        <span className="text-[14px] font-bold">What moved</span>
        <span className="text-[12px]">vs prior {WEEKS} weeks</span>
      </div>
      <div className={`${MOVE_COLS} py-1.5 border-b border-line_hair cc-caps text-[11px]`}>
        <span />
        {SIDES.map((side) => (
          <span key={side} className="flex items-center justify-end gap-1.5 min-w-0">
            <SideDot side={side} small />
            <span className="truncate">{names[side]}</span>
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
          className={`${MOVE_COLS} pl-3 w-full h-[45px] text-left text-[13px] border-l-2 border-b border-b-line_hair last:border-b-0 transition-colors ${
            s.key === step ? "cc-row-selected" : "border-transparent enabled:hover:bg-fill_soft"
          }`}
        >
          <span className="min-w-0 leading-tight">
            <span className="block truncate font-semibold">{s.label}</span>
            {ready && <span className="block text-[11px]">{plural(items.filter((i) => bucketOf(i, metric) === s.key).length, "item")}</span>}
          </span>
          {SIDES.map((side) => {
            const value = ready ? steps[side][s.key] : 0;
            return (
              <span key={side} className={`text-right text-[14px] font-semibold tabular-nums ${value ? changeText(value > 0) : ""}`}>
                {value ? signedAmount(value, metric) : "—"}
              </span>
            );
          })}
        </button>
      ))}
    </div>
  );
};

export default WhatMoved;
