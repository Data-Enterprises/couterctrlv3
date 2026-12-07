// Hooks
import { useCursorTip } from "../../../../../components-dev/tooltip/useCursorTip";

// Utils
import { SUMMARY_CARD } from "../utils";

// Interfaces
import type { LpMetric } from "../../../../../features/dev/devLossPreventionSlice";
import type { HourBar } from "../../interfaces";
import type { HourFact } from "../interfaces";

// Components
import HourTip from "./HourTip";

interface HourlyCardProps {
  bars: HourBar[];
  facts: HourFact[];
  metric: LpMetric;
}

/** Summary's When it happened: the facts on the left, and a bar per hour against that hour's usual week, each with Sales' hour tooltip. */
const HourlyCard = ({ bars, facts, metric }: HourlyCardProps) => {
  const { tip, track, clear } = useCursorTip<number>();
  const max = Math.max(1, ...bars.flatMap((b) => [b.now, b.usual]));
  const peak = Math.max(0, ...bars.map((b) => b.now));
  const weekNow = bars.reduce((s, b) => s + b.now, 0);
  const tipBar = tip ? bars.find((b) => b.hour === tip.key) : undefined;
  return (
    <div className={`${SUMMARY_CARD} col-span-3 flex min-h-[220px]`}>
      <aside className="w-[250px] flex-shrink-0 border-r-2 border-brand_navy/85 p-3.5 flex flex-col gap-3">
        <span className="text-[14px] font-semibold text-content">When it happened</span>
        {facts.map((f) => (
          <span key={f.label} className="flex flex-col">
            <span className="text-[12px] text-content/95">{f.label}</span>
            <span className="text-[16px] font-bold text-content">{f.value}</span>
          </span>
        ))}
      </aside>
      <div className="flex-1 min-w-0 p-3.5 flex flex-col gap-1.5">
        <div className="flex-1 flex items-end gap-1.5 border-b border-brand_line" onMouseLeave={clear}>
          {bars.map((b) => (
            <div key={b.hour} onMouseMove={track(b.hour)} className="flex-1 h-full relative flex items-end cursor-default">
              <div
                className={`w-full rounded-t ${b.now === peak && peak > 0 ? "bg-brand_navy" : "bg-brand_navy/30"}`}
                style={{ height: `${(b.now / max) * 100}%` }}
              />
              <div className="absolute left-0 right-0 h-0.5 bg-red-500" style={{ bottom: `${(b.usual / max) * 100}%` }} />
            </div>
          ))}
        </div>
        <div className="flex gap-1.5">
          {bars.map((b) => (
            <span key={b.hour} className="flex-1 text-center text-[11px] text-content/95">
              {b.label}
            </span>
          ))}
        </div>
        <div className="flex gap-4 text-[11px] text-content/95">
          <span className="flex items-center gap-1.5">
            <span className="w-3 h-2 rounded-sm bg-brand_navy" />
            exceptions this week, by hour
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-3 h-0.5 bg-red-500" />
            its usual week
          </span>
        </div>
      </div>
      {tip && tipBar && <HourTip bar={tipBar} weekNow={weekNow} metric={metric} x={tip.x} y={tip.y} />}
    </div>
  );
};

export default HourlyCard;
