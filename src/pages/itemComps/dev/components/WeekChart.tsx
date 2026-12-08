// Utils
import { CARD } from "../utils";
import { amount, endAmount, tickAmount } from "../utils/format";

// Interfaces
import type { CompMetric } from "../../../../interfaces/itemComps";
import type { ByPeriod, LoadState, Readout, WeekPair } from "../interfaces";

// Components
import ListLines from "./ListLines";

interface WeekChartProps {
  /** What the lines count. */
  sub: string;
  weeks: ByPeriod<WeekPair[]>;
  /** Whether the prior weeks are in. */
  prior: LoadState;
  metric: CompMetric;
  readouts?: Record<string, Readout>;
}

/** The weeks as a card, filling the height left under the card above. */
const WeekChart = ({ sub, weeks, prior, metric, readouts }: WeekChartProps) => (
  <div
    className={`flex-1 min-h-[240px] flex flex-col text-content ${CARD}`}
    data-help="week-chart"
  >
    <div className="flex items-baseline gap-2 px-3.5 pt-2.5">
      <span className="text-[14px] font-bold">Week by week</span>
      <span className="text-[12px]">{sub}</span>
    </div>
    <div className="flex-1 min-h-0 flex flex-col pl-3.5 pr-1.5 pt-2 pb-2.5">
      <ListLines
        weeks={weeks}
        prior={prior}
        what={sub}
        readouts={readouts}
        show={(v) => amount(v, metric)}
        tick={(v) => tickAmount(v, metric)}
        end={(v) => endAmount(v, metric)}
        narrow
      />
    </div>
  </div>
);

export default WeekChart;
