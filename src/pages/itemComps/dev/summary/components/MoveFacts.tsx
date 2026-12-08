// Hooks
import { useItemCompsCtx } from "../../hooks";
import { useReport, useWeekLoad } from "../../hooks/report";

// Utils
import { changeText } from "../../utils";
import { WEEKS } from "../../utils/weeks";
import { moveFacts } from "../utils";

// Components
import Bar from "../../../../../components-dev/skeleton/Bar";
import SkeletonStatus from "../../../../../components-dev/skeleton/SkeletonStatus";
import SideDot from "../../components/SideDot";

/** What moved most since the weeks before, a line each. It takes both periods, so it waits for them. */
const MoveFacts = () => {
  const { metric } = useItemCompsCtx();
  const { items } = useReport();
  const { state } = useWeekLoad();

  if (state.prior === "failed") return <p className="flex-1 flex items-center text-[13px]">The prior {WEEKS} weeks didn't load</p>;
  if (state.now === "loading" || state.prior === "loading")
    return (
      <div aria-busy="true" className="flex-1 flex flex-col">
        <SkeletonStatus label="Loading Movement" />
        {["84%", "72%", "64%", "56%"].map((w) => (
          <div key={w} className="flex-1 flex flex-col justify-center gap-1.5">
            <Bar w="38%" h={9} />
            <Bar w={w} h={12} />
          </div>
        ))}
      </div>
    );
  return (
    <div className="flex-1 flex flex-col">
      {moveFacts(items, metric).map(({ label, side, name, change }) => (
        <div key={label} className="flex-1 flex flex-col justify-center py-0.5 border-t border-brand_line first:border-t-0 leading-tight">
          <span className="text-[12px]">{label}</span>
          <span className="flex items-center gap-1.5 text-[14px]">
            {side && <SideDot side={side} small />}
            <strong className="flex-1 truncate font-bold" title={name}>
              {name}
            </strong>
            {change && <span className={`font-semibold tabular-nums ${changeText(change.up)}`}>{change.text}</span>}
          </span>
        </div>
      ))}
    </div>
  );
};

export default MoveFacts;
