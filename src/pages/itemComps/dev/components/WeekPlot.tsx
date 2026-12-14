// Utils
import { downOf } from "../utils/lines";

// Interfaces
import type { MouseEvent } from "react";
import type { ChartLine, ChartWeek } from "../interfaces";

// Components
import Bar from "../../../../components-dev/skeleton/Bar";

interface WeekPlotProps {
  lines: ChartLine[];
  weeks: ChartWeek[];
  /** The columns the weeks sit in, as their dates do. */
  cols: string;
  /** From zero up, so a bar's height is its value. */
  scale: number[];
  /** Both periods are drawn, with a line between them. */
  split: boolean;
  /** The first half is still loading. */
  waiting: boolean;
  /** The week under the mouse, by the day it ends. */
  over?: string;
  track: (end: string) => (e: MouseEvent) => void;
}

/** The bars themselves over the scale's rules, one for each thing compared, side by side in each week. */
const WeekPlot = ({
  lines,
  weeks,
  cols,
  scale,
  split,
  waiting,
  over,
  track,
}: WeekPlotProps) => (
  <div className="relative flex-1 min-w-0 border-b border-line_strong">
    {scale.map((v) => (
      <span
        key={v}
        className="absolute inset-x-0 border-t border-line_field"
        style={{ top: `${downOf(v, scale)}%` }}
      />
    ))}
    {split && (
      <span className="absolute inset-y-0 left-1/2 border-l border-brand_navy/30" />
    )}
    {waiting && (
      <span className="absolute inset-y-0 left-0 w-1/2 pr-2">
        <Bar h="100%" />
      </span>
    )}
    {/* Keyed on the columns, so the bars grow again when the prior weeks join them. */}
    <div key={`bars ${cols}`} className={`absolute inset-0 grid ${cols}`}>
      {weeks.map(({ days, values }) => (
        <div
          key={days.end}
          onMouseMove={track(days.end)}
          className={`h-full flex items-end justify-center gap-[3px] px-[8%] rounded-t ${over === days.end ? "bg-fill_soft" : ""}`}
        >
          {lines.map(({ name, fill }, i) => {
            const value = values[i];
            return (
              <span
                key={name}
                className={`flex-1 max-w-[22px] rounded-t-[3px] origin-bottom motion-safe:animate-grow-y motion-safe:transition-[height] motion-safe:duration-500 motion-safe:ease-out ${value ? "min-h-[2px]" : ""} ${fill}`}
                style={{
                  height: `${value && value > 0 ? 100 - downOf(value, scale) : 0}%`,
                }}
              />
            );
          })}
        </div>
      ))}
    </div>
  </div>
);

export default WeekPlot;
