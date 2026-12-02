// Utils
import { formatChange, formatWhole, GRADE_PILL, overUnder } from "../../utils";

// Interfaces
import type { LpMetric } from "../../../../../features/dev/devLossPreventionSlice";
import type { BarRow } from "../../interfaces";
import type { TypeSide } from "../interfaces";

// Components
import TypeWeekChart from "./TypeWeekChart";

interface TypeStoreCardProps {
  name: string;
  side: TypeSide;
  metric: LpMetric;
  /** The type's seven days at this store, against each weekday's usual. */
  days: BarRow[];
  threshold: number;
  /** The counterpart's name sits on the grey chip, as it does over the split bars. */
  theirs?: boolean;
}

/**
 * One store's section for the picked type: the figure large with its graded change, what it is worth over its
 * usual and the usual stacked at the right, and the seven days against each weekday's usual.
 */
const TypeStoreCard = ({ name, side, metric, days, threshold, theirs = false }: TypeStoreCardProps) => (
  <div className="px-4 py-3 flex flex-col gap-2 min-w-0">
    <span className={`text-[11px] cc-caps-strong truncate self-start ${theirs ? "bg-fill_track_strong px-1.5 rounded-sm" : ""}`}>{name}</span>
    <div className="flex items-start justify-between gap-3">
      <div className="flex items-baseline gap-2 flex-wrap min-w-0">
        <span className="text-[26px] font-bold leading-none text-content tabular-nums">{side.totals ? formatWhole(side.now, metric) : "None"}</span>
        <span className={`text-[12px] cc-tag ${GRADE_PILL[side.grade]}`}>{side.pct === null ? "no usual" : formatChange(side.pct)}</span>
      </div>
      {side.usualNow !== null && (
        <div className="flex flex-col items-end text-right flex-shrink-0 leading-tight">
          <span className={`text-[13px] font-bold ${side.now >= side.usualNow ? "text-delta_negative_text" : "text-delta_positive_text"}`}>
            {overUnder(side.now, side.usualNow, metric)}
          </span>
          <span className="text-[12px] text-content">usual {formatWhole(side.usualNow, metric)}</span>
        </div>
      )}
    </div>
    <TypeWeekChart days={days} threshold={threshold} />
  </div>
);

export default TypeStoreCard;
