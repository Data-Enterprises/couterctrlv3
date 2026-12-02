// Utils
import { hourRangeLabel } from "../../../../../utils/exceptionLines";
import { hourTipRows } from "../utils";

// Interfaces
import type { LpMetric } from "../../../../../features/dev/devLossPreventionSlice";
import type { HourBar } from "../../interfaces";

// Components
import CursorTipBox from "../../../../../components-dev/tooltip/CursorTipBox";

interface HourTipProps {
  bar: HourBar;
  /** The week's exceptions across every hour: the base for the hour's share. */
  weekNow: number;
  metric: LpMetric;
  x: number;
  y: number;
}

/** One hour's readout on the hourly chart, following the mouse in the app's tooltip frame, laid out as Sales' hour tooltip is. */
const HourTip = ({ bar, weekNow, metric, x, y }: HourTipProps) => (
  <CursorTipBox x={x} y={y} className="py-2.5 min-w-[200px]">
    <div className="text-[14px] font-bold text-content mb-1.5 whitespace-nowrap">{hourRangeLabel(bar.hour)}</div>
    {hourTipRows(bar, weekNow, metric).map(([label, value]) => (
      <div key={label} className="flex items-baseline justify-between gap-5 leading-relaxed whitespace-nowrap">
        <span className="text-[13px] text-content">{label}</span>
        <span className="text-[13px] font-semibold text-content tabular-nums">{value}</span>
      </div>
    ))}
  </CursorTipBox>
);

export default HourTip;
