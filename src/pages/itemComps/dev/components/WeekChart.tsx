// Hooks
import { useSideNames } from "../hooks/report";

// Utils
import { SIDE_FILL } from "../../../../components-dev/compare/utils";
import { CARD, columnShare, SIDES } from "../utils";
import { amount, shortAmount } from "../utils/format";
import { rangeLabel } from "../utils/weeks";

// Interfaces
import type { CompMetric } from "../../../../interfaces/itemComps";
import type { WeekPair } from "../interfaces";

interface WeekChartProps {
  /** What the columns count. */
  sub: string;
  weeks: WeekPair[];
  metric: CompMetric;
}

/**
 * Both lists week by week, a pair of columns each, on one scale from zero, filling
 * the height left under the card above, which names the colours.
 */
const WeekChart = ({ sub, weeks, metric }: WeekChartProps) => {
  const names = useSideNames();
  const most = Math.max(...weeks.flatMap((w) => SIDES.map((s) => w.values[s] ?? 0)));
  const text = (value: number | null) => (value === null ? "—" : amount(value, metric));

  return (
    <div className={`flex-1 min-h-[150px] flex flex-col text-content ${CARD}`} data-help="week-chart">
      <div className="flex items-baseline gap-2 px-3.5 pt-2.5">
        <span className="text-[14px] font-bold">Week by week</span>
        <span className="text-[12px]">{sub}</span>
      </div>
      <div
        className="flex-1 min-h-0 grid grid-cols-4 px-2.5 pt-2 pb-2.5 text-center text-[11px] tabular-nums"
        role="img"
        aria-label={SIDES.map((s) => `${names[s]} by week: ${weeks.map((w) => text(w.values[s])).join(", ")}`).join(". ")}
      >
        {weeks.map((w) => (
          <div key={w.days.end} className="flex flex-col">
            <div className="flex-1 flex justify-center gap-1 border-b border-line_strong">
              {SIDES.map((s) => {
                const value = w.values[s];
                const share = columnShare(value ?? 0, most);
                return (
                  <div key={s} className="w-7 flex flex-col items-center" title={`${names[s]} | ${rangeLabel(w.days)} | ${text(value)}`}>
                    <span style={{ flexGrow: 1 - share }} />
                    <span className="leading-4 font-semibold whitespace-nowrap">{value === null ? "—" : shortAmount(value, metric)}</span>
                    <span className={`w-full rounded-t-[3px] ${share > 0 ? "min-h-[2px]" : ""} ${SIDE_FILL[s]}`} style={{ flexGrow: share }} />
                  </div>
                );
              })}
            </div>
            <p className="pt-1">{rangeLabel(w.days).slice(0, 5)}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default WeekChart;
