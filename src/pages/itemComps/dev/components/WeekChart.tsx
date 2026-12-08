// Utils
import { CARD } from "../utils";
import { amount, shortAmount } from "../utils/format";

// Interfaces
import type { CompMetric } from "../../../../interfaces/itemComps";
import type { Readout, WeekPair } from "../interfaces";

// Components
import WeekColumns from "./WeekColumns";

interface WeekChartProps {
  /** What the columns count. */
  sub: string;
  weeks: WeekPair[];
  metric: CompMetric;
  readouts?: Record<string, Readout>;
}

/** The week columns as a card, filling the height left under the card above, which names the colours. */
const WeekChart = ({ sub, weeks, metric, readouts }: WeekChartProps) => (
  <div
    className={`flex-1 min-h-[145px] flex flex-col text-content ${CARD}`}
    data-help="week-chart"
  >
    <div className="flex items-baseline gap-2 px-3.5 pt-2.5">
      <span className="text-[14px] font-bold">Week by week</span>
      <span className="text-[12px]">{sub}</span>
    </div>
    <div className="flex-1 min-h-0 flex flex-col px-2.5 pt-2 pb-2.5 text-[11px]">
      <WeekColumns
        weeks={weeks}
        what={sub}
        readouts={readouts}
        show={(v) => amount(v, metric)}
        short={(v) => shortAmount(v, metric)}
      />
    </div>
  </div>
);

export default WeekChart;
