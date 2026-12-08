// Utils
import { SIDE_FILL } from "../../../../../components-dev/compare/utils";
import { formatCurrency2 } from "../../../../../utils";
import { columnShare, NEUTRAL_BAR } from "../../utils";
import { amount } from "../../utils/format";
import { rangeLabel } from "../../utils/weeks";

// Interfaces
import type { Side } from "../../../../../components-dev/compare/interfaces";
import type { DealWeek } from "../interfaces";

interface WeekColumnProps {
  week: DealWeek;
  /** The biggest week's units, which fill the height. */
  most: number;
  side: Side;
}

/** One week as a column: units on deal stacked on the rest, with the average price paid under it. */
const WeekColumn = ({ week, most, side }: WeekColumnProps) => {
  const units = week.deal + week.rest;
  const parts = [
    { key: "deal", units: week.deal, fill: SIDE_FILL[side] },
    { key: "rest", units: week.rest, fill: NEUTRAL_BAR },
  ].filter((p) => p.units > 0);

  return (
    <div
      className="min-w-0 flex flex-col text-[11px] tabular-nums"
      title={`${rangeLabel(week.days)} | ${amount(week.deal, "qty")} on deal | ${amount(week.rest, "qty")} not on deal`}
    >
      <div className="flex-1 flex flex-col items-center border-b border-line_strong">
        <span style={{ flexGrow: 1 - columnShare(units, most) }} />
        <span className="leading-4 font-semibold">{amount(units, "qty")}</span>
        {parts.map((p, i) => (
          <span
            key={p.key}
            className={`w-[70%] max-w-[44px] min-h-[2px] ${i === 0 ? "rounded-t-[3px]" : ""} ${p.fill}`}
            style={{ flexGrow: columnShare(p.units, most) }}
          />
        ))}
      </div>
      <span className="pt-1 text-[12px] font-semibold">
        {week.price === null ? "—" : formatCurrency2(week.price)}
      </span>
      <span>{rangeLabel(week.days).slice(0, 5)}</span>
    </div>
  );
};

export default WeekColumn;
