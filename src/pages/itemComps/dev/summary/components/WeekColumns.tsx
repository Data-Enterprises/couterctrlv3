// Hooks
import { useCursorTip } from "../../../../../components-dev/tooltip/useCursorTip";
import { useSideNames } from "../../hooks/report";

// Utils
import { SIDE_FILL } from "../../../../../components-dev/compare/utils";
import { columnShare, SIDES } from "../../utils";
import { plain } from "../../utils/readouts";
import { rangeLabel } from "../../utils/weeks";

// Interfaces
import type { Readout, WeekPair } from "../../interfaces";

// Components
import ReadoutTip from "../../components/ReadoutTip";

interface WeekColumnsProps {
  weeks: WeekPair[];
  /** What the columns count, for the tooltip. */
  what: string;
  /** A fuller tooltip for each week, by the day it ends. Left out, it is the two values. */
  readouts?: Record<string, Readout>;
  /** A value in full, for the tooltip. */
  show: (v: number) => string;
  /** A value short enough to sit on its column. Left out, it is shown in full. */
  short?: (v: number) => string;
  /** The top of the scale, when two charts share one. Left out, it is the tallest here. */
  top?: number;
}

/** Both lists week by week, a pair of columns each, on one scale from zero, filling the height given. */
const WeekColumns = ({
  weeks,
  what,
  readouts,
  show,
  short = show,
  top,
}: WeekColumnsProps) => {
  const names = useSideNames();
  const { tip, track, clear } = useCursorTip<string>();
  const most =
    top ??
    Math.max(...weeks.flatMap((w) => SIDES.map((s) => w.values[s] ?? 0)));
  const text = (value: number | null) => (value === null ? "—" : show(value));
  const over = tip && weeks.find((w) => w.days.end === tip.key);
  const readout =
    over &&
    (readouts?.[tip.key] ?? {
      title: rangeLabel(over.days),
      pair: true,
      rows: [
        { label: what, values: SIDES.map((s) => plain(text(over.values[s]))) },
      ],
    });

  return (
    <div
      className="flex-1 min-h-0 grid grid-cols-4 text-center tabular-nums"
      role="img"
      aria-label={SIDES.map(
        (s) =>
          `${names[s]} by week: ${weeks.map((w) => text(w.values[s])).join(", ")}`,
      ).join(". ")}
      onMouseLeave={clear}
    >
      {weeks.map((w) => (
        <div
          key={w.days.end}
          onMouseMove={track(w.days.end)}
          className="flex flex-col"
        >
          <div className="flex-1 flex justify-center gap-1 border-b border-line_strong">
            {SIDES.map((s) => {
              const value = w.values[s];
              const share = columnShare(value ?? 0, most);
              return (
                <div
                  key={s}
                  className="w-[40%] max-w-[44px] flex flex-col items-center"
                >
                  <span
                    className="motion-safe:transition-[flex-grow] motion-safe:duration-500 motion-safe:ease-out"
                    style={{ flexGrow: 1 - share }}
                  />
                  <span className="leading-4 font-semibold whitespace-nowrap motion-safe:animate-fade-late">
                    {value === null ? "—" : short(value)}
                  </span>
                  <span
                    className={`w-full rounded-t-[3px] cc-bar-y ${share > 0 ? "min-h-[2px]" : ""} ${SIDE_FILL[s]}`}
                    style={{ flexGrow: share }}
                  />
                </div>
              );
            })}
          </div>
          <p className="pt-1">{rangeLabel(w.days).slice(0, 5)}</p>
        </div>
      ))}
      {tip && readout && <ReadoutTip readout={readout} x={tip.x} y={tip.y} />}
    </div>
  );
};

export default WeekColumns;
