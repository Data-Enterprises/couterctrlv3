// Utils
import { downOf, linePieces } from "../utils/lines";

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
  scale: number[];
  /** Both periods are drawn, with a line between them. */
  split: boolean;
  /** The first half is still loading. */
  waiting: boolean;
  /** The week under the mouse, by the day it ends. */
  over?: string;
  track: (end: string) => (e: MouseEvent) => void;
}

/** The lines themselves over the scale's rules, a dot a week. The drawing stretches to fit, so the dots are laid over it to stay round. */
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
  <div className="relative flex-1 min-w-0">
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
    {/* Keyed on the columns, so the lines draw again when the prior weeks join them. The two keys differ, or React leaves an old drawing behind. */}
    <svg
      key={`lines ${cols}`}
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      aria-hidden
      className="absolute inset-0 w-full h-full overflow-visible cc-line-draw"
    >
      {/* The first line is drawn last, so it is on top where they cross. */}
      {lines
        .map(({ name, stroke }, i) => (
          <g key={name} className={`fill-none ${stroke}`}>
            {linePieces(
              weeks.map((w) => w.values[i]),
              scale,
            ).map((points) => (
              <polyline
                key={points}
                points={points}
                strokeWidth={2}
                strokeLinejoin="round"
                strokeLinecap="round"
                vectorEffect="non-scaling-stroke"
              />
            ))}
          </g>
        ))
        .reverse()}
    </svg>
    <div key={`dots ${cols}`} className={`absolute inset-0 grid cc-line-draw ${cols}`}>
      {weeks.map(({ days, values }) => (
        <div
          key={days.end}
          onMouseMove={track(days.end)}
          className="relative h-full"
        >
          {over === days.end && (
            <span className="absolute inset-y-0 left-1/2 border-l border-brand_navy/45" />
          )}
          {lines
            .map(({ name, fill }, i) => {
              const value = values[i];
              return (
                value !== null && (
                  <span
                    key={name}
                    className={`absolute left-1/2 w-2 h-2 -m-1 rounded-full ring-2 ring-brand_paper ${fill}`}
                    style={{ top: `${downOf(value, scale)}%` }}
                  />
                )
              );
            })
            .reverse()}
        </div>
      ))}
    </div>
  </div>
);

export default WeekPlot;
