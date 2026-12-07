// Hooks
import { useItemCompsCtx } from "../../hooks";
import { useReport, useSideNames } from "../../hooks/report";

// Utils
import { CARD, SIDES } from "../../utils";
import { amount } from "../../utils/format";
import { valueOf } from "../../utils/report";
import { rangeLabel } from "../../utils/weeks";
import { CHART, chartOf, shortAmount, SIDE_LINE } from "../utils";

/** Both lists week by week, on one scale, each named at the end of its line. */
const WeekChart = () => {
  const { metric } = useItemCompsCtx();
  const { weeks } = useReport();
  const names = useSideNames();
  const values = { A: weeks.map((w) => valueOf(w.now.A, metric)), B: weeks.map((w) => valueOf(w.now.B, metric)) };
  const plot = chartOf(values);

  return (
    <div className={`flex flex-col text-content ${CARD}`} data-help="week-chart">
      <div className="flex items-baseline gap-2 px-3.5 pt-3">
        <span className="text-[14px] font-bold">Week by week</span>
        <span className="text-[12px]">{metric === "qty" ? "units" : "net sales"}</span>
      </div>
      <div className="flex-1 flex items-center">
        <svg
          viewBox={`0 0 ${CHART.w} ${CHART.h}`}
          className="block w-full"
          role="img"
          aria-label={SIDES.map((s) => `${names[s]} by week: ${values[s].map((v) => amount(v, metric)).join(", ")}`).join(". ")}
        >
          {plot.ticks.map((t) => (
            <g key={t.value}>
              <line x1={CHART.left} x2={CHART.right + 8} y1={t.y} y2={t.y} className="stroke-line_field" />
              <text x={CHART.left - 8} y={t.y + 4} textAnchor="end" fontSize={11} className="fill-content">
                {shortAmount(t.value, metric)}
              </text>
            </g>
          ))}
          {SIDES.map((s) => (
            <g key={s} className={SIDE_LINE[s]}>
              <polyline points={plot.x.map((x, i) => `${x},${plot.y[s][i]}`).join(" ")} fill="none" strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
              {weeks.map((w, i) => (
                <circle key={w.days.end} cx={plot.x[i]} cy={plot.y[s][i]} r={4} strokeWidth={2} className="stroke-brand_paper">
                  <title>{`${names[s]} | ${rangeLabel(w.days)} | ${amount(values[s][i], metric)}`}</title>
                </circle>
              ))}
              <text x={CHART.right + 14} y={plot.ends[s] - 1} fontSize={12} fontWeight={700} stroke="none" className="fill-content">
                {names[s].length > 11 ? `${names[s].slice(0, 10)}…` : names[s]}
              </text>
              <text x={CHART.right + 14} y={plot.ends[s] + 13} fontSize={11} stroke="none" className="fill-content">
                {amount(values[s][weeks.length - 1], metric)}
              </text>
            </g>
          ))}
          {weeks.map((w, i) => (
            <text key={w.days.end} x={plot.x[i]} y={CHART.h - 12} textAnchor="middle" fontSize={11} className="fill-content">
              {rangeLabel(w.days).slice(0, 5)}
            </text>
          ))}
        </svg>
      </div>
    </div>
  );
};

export default WeekChart;
