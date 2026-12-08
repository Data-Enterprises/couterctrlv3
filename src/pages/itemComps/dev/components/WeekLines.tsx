// Hooks
import { useCursorTip } from "../../../../components-dev/tooltip/useCursorTip";

// Utils
import { chartWeeks, downOf, endsOf, scaleOf } from "../utils/lines";
import { rangeLabel, WEEKS } from "../utils/weeks";

// Interfaces
import type {
  ByPeriod,
  ChartLine,
  ChartWeek,
  LoadState,
  Readout,
} from "../interfaces";

// Components
import ReadoutTip from "./ReadoutTip";
import WeekPlot from "./WeekPlot";

interface WeekLinesProps {
  lines: ChartLine[];
  /** A chart of only the last weeks has no prior ones. */
  weeks: ByPeriod<ChartWeek[]>;
  /** Whether the prior weeks are in. Until they are, their half is held for them. */
  prior: LoadState;
  /** What each week's tooltip reads, by the day the week ends. */
  readouts: Record<string, Readout>;
  /** A value in full, then on the scale, then beside the end of its line. */
  show: (v: number) => string;
  tick: (v: number) => string;
  end: (v: number) => string;
  /** A few words across from the key. */
  note?: string;
  /** In a side card, where every other date is left out to fit. */
  narrow?: boolean;
}

/**
 * A line for each thing compared, across both periods on one scale, filling the height
 * given. The last weeks draw first; the prior ones follow when they are in.
 */
const WeekLines = ({
  lines,
  weeks,
  prior,
  readouts,
  show,
  tick,
  end,
  note,
  narrow = false,
}: WeekLinesProps) => {
  const { tip, track, clear } = useCursorTip<string>();
  const shown = chartWeeks(weeks, prior);
  const split = shown.length > weeks.now.length;
  const cols = split ? "grid-cols-8" : "grid-cols-4";
  const scale = scaleOf(shown.flatMap((w) => w.values));
  const last = shown[shown.length - 1].values;
  const ends = endsOf(last, scale, narrow ? 12 : 7);
  const text = (v: number | null) => (v === null ? "—" : show(v));
  const waiting = split && prior === "loading";
  // A week still loading has nothing to read out.
  const over =
    tip && !(waiting && weeks.prior.some((w) => w.days.end === tip.key))
      ? tip
      : null;
  const readout = over && readouts[over.key];

  return (
    <div className="flex-1 min-h-0 flex flex-col tabular-nums">
      <div className="flex items-center gap-3.5 pb-3.5 text-[12px]">
        {lines.map(({ name, fill }) => (
          <span key={name} className="flex items-center gap-1.5 min-w-0">
            <span className={`w-3 h-[3px] flex-shrink-0 rounded-sm ${fill}`} />
            <span className="truncate">{name}</span>
          </span>
        ))}
        {note && <span className="flex-1 truncate text-right">{note}</span>}
      </div>
      <div
        className="flex-1 min-h-0 flex"
        role="img"
        aria-label={lines
          .map(
            ({ name }, i) =>
              `${name} by week: ${shown.map((w) => text(w.values[i])).join(", ")}`,
          )
          .join(". ")}
        onMouseLeave={clear}
      >
        <div className="relative w-9 flex-shrink-0 text-[10px]">
          {scale.map((v) => (
            <span
              key={v}
              className="absolute right-1.5 -translate-y-1/2"
              style={{ top: `${downOf(v, scale)}%` }}
            >
              {tick(v)}
            </span>
          ))}
        </div>
        <WeekPlot
          lines={lines}
          weeks={shown}
          cols={cols}
          scale={scale}
          split={split}
          waiting={waiting}
          over={over?.key}
          track={track}
        />
        <div className="relative w-10 flex-shrink-0 text-[11px] font-semibold">
          {ends.map((at, i) => {
            const value = last[i];
            return (
              at !== null &&
              value !== null && (
                <span
                  key={lines[i].name}
                  className="absolute left-0 -translate-y-1/2 whitespace-nowrap"
                  style={{ top: `${at}%` }}
                >
                  {end(value)}
                </span>
              )
            );
          })}
        </div>
      </div>
      <div className={`grid ${cols} ml-9 mr-10 pt-2 text-center text-[10px]`}>
        {shown.map(({ days, under }, i) => (
          <span
            key={days.end}
            className={`flex flex-col items-center whitespace-nowrap ${narrow && split && i % 2 ? "invisible" : ""}`}
          >
            {under && (
              <span className="text-[12px] font-semibold">{under}</span>
            )}
            <span className="mt-auto">{rangeLabel(days).slice(0, 5)}</span>
          </span>
        ))}
        {split && (
          <span className="col-span-4 pt-1 cc-caps text-[11px] whitespace-nowrap">
            Prior {WEEKS} weeks
          </span>
        )}
        <span className="col-span-4 pt-1 cc-caps text-[11px] whitespace-nowrap">
          Last {WEEKS} weeks
        </span>
      </div>
      {over && readout && (
        <ReadoutTip readout={readout} x={over.x} y={over.y} />
      )}
    </div>
  );
};

export default WeekLines;
