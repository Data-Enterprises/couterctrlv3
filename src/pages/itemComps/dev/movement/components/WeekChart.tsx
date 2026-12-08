// Hooks
import { useItemCompsCtx } from "../../hooks";
import { useReport, useSideNames } from "../../hooks/report";

// Utils
import { SIDE_FILL } from "../../../../../components-dev/compare/utils";
import { CARD, columnShare, SIDES } from "../../utils";
import { amount } from "../../utils/format";
import { valueOf } from "../../utils/report";
import { rangeLabel } from "../../utils/weeks";
import { shortAmount } from "../utils";

/**
 * Both lists week by week, a pair of columns each, on one scale from zero, filling
 * the height left under What moved, which names the colours.
 */
const WeekChart = () => {
  const { metric } = useItemCompsCtx();
  const { weeks } = useReport();
  const names = useSideNames();
  const most = Math.max(...weeks.flatMap((w) => SIDES.map((s) => valueOf(w.now[s], metric))));

  return (
    <div className={`flex-1 min-h-[180px] flex flex-col text-content ${CARD}`} data-help="week-chart">
      <div className="flex items-baseline gap-2 px-3.5 pt-2.5">
        <span className="text-[14px] font-bold">Week by week</span>
        <span className="text-[12px]">{metric === "qty" ? "units" : "net sales"}</span>
      </div>
      <div
        className="flex-1 min-h-0 grid grid-cols-4 px-2.5 pt-2 pb-2.5 text-center text-[11px] tabular-nums"
        role="img"
        aria-label={SIDES.map((s) => `${names[s]} by week: ${weeks.map((w) => amount(valueOf(w.now[s], metric), metric)).join(", ")}`).join(". ")}
      >
        {weeks.map((w) => (
          <div key={w.days.end} className="flex flex-col">
            <div className="flex-1 flex justify-center gap-1 border-b border-line_strong">
              {SIDES.map((s) => {
                const value = valueOf(w.now[s], metric);
                const share = columnShare(value, most);
                return (
                  <div key={s} className="w-7 flex flex-col items-center" title={`${names[s]} | ${rangeLabel(w.days)} | ${amount(value, metric)}`}>
                    <span style={{ flexGrow: 1 - share }} />
                    <span className="leading-4 font-semibold whitespace-nowrap">{shortAmount(value, metric)}</span>
                    <span className={`w-full rounded-t-[3px] ${value > 0 ? "min-h-[2px]" : ""} ${SIDE_FILL[s]}`} style={{ flexGrow: share }} />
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
