// Utils
import { COLUMN_FILL, formatChange, formatWhole, GRADE_PILL } from "../../utils";

// Interfaces
import type { LpMetric } from "../../../../../features/dev/devLossPreventionSlice";
import type { TypeSide } from "../interfaces";

interface TypeStoreCardProps {
  name: string;
  side: TypeSide;
  metric: LpMetric;
  /** The counterpart's card is tinted, as the counterpart is everywhere. */
  theirs?: boolean;
}

/** One store's week for the picked type: the figure large, its change graded, and a bullet bar of the week against a mark at its usual. */
const TypeStoreCard = ({ name, side, metric, theirs = false }: TypeStoreCardProps) => {
  const top = Math.max(side.now, side.usualNow ?? 0) || 1;
  return (
    <div
      className={`rounded-lg border shadow-card p-3 flex flex-col gap-2 min-w-0 ${
        theirs ? "bg-store_compare_tint/45 border-brand_navy/20" : "bg-brand_paper border-brand_line"
      }`}
    >
      <span className="text-[11px] cc-caps-strong truncate">{name}</span>
      <div className="flex items-baseline gap-2 flex-wrap">
        <span className="text-[26px] font-bold leading-none text-content tabular-nums">{side.totals ? formatWhole(side.now, metric) : "None"}</span>
        <span className={`text-[12px] cc-tag ${GRADE_PILL[side.grade]}`}>{side.pct === null ? "no usual" : formatChange(side.pct)}</span>
      </div>
      <span className="relative h-3 rounded bg-bkg">
        <span className={`absolute left-0 top-0 bottom-0 rounded ${COLUMN_FILL[side.grade]}`} style={{ width: `${(side.now / top) * 100}%` }} />
        {side.usualNow !== null && (
          <span className="absolute -top-1 -bottom-1 w-0.5 bg-content" style={{ left: `${(side.usualNow / top) * 100}%` }} />
        )}
      </span>
      <span className="text-[12px] text-content">{side.usualNow === null ? "no usual week" : `usual ${formatWhole(side.usualNow, metric)} (the mark)`}</span>
    </div>
  );
};

export default TypeStoreCard;
