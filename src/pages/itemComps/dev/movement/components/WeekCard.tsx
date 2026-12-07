// Hooks
import { useItemCompsCtx } from "../../hooks";

// Utils
import { SIDE_FILL } from "../../../../../components-dev/compare/utils";
import { SIDES } from "../../utils";
import { amount } from "../../utils/format";
import { valueOf } from "../../utils/report";
import { rangeLabel } from "../../utils/weeks";

// Interfaces
import type { WeekSums } from "../../interfaces";

// Components
import ListBadge from "../../../../../components-dev/compare/ListBadge";

interface WeekCardProps {
  week: WeekSums;
  /** The biggest week of either list: a full bar. */
  top: number;
}

/** One week: A over B. */
const WeekCard = ({ week, top }: WeekCardProps) => {
  const { metric } = useItemCompsCtx();
  return (
    <div className="min-w-0 flex flex-col gap-1.5 px-2.5 pt-2 pb-2.5 rounded-lg border border-line_hair bg-fill_soft">
      <span className="text-[11px] font-semibold text-content">{rangeLabel(week.days)}</span>
      {SIDES.map((side) => {
        const now = valueOf(week.now[side], metric);
        return (
          <div key={side} className="grid grid-cols-[18px_minmax(0,1fr)] gap-x-2 items-center">
            <ListBadge side={side} />
            <div className="min-w-0 flex flex-col gap-0.5">
              <span className="text-[13px] font-semibold text-content tabular-nums">{now ? amount(now, metric) : "No sales"}</span>
              <div className="h-[5px] rounded-full overflow-hidden bg-fill_track">
                <div className={`h-full rounded-full ${SIDE_FILL[side]}`} style={{ width: `${Math.max(0, (now / top) * 100)}%` }} />
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default WeekCard;
