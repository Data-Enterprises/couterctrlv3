// Hooks
import { useSideNames } from "../hooks/report";

// Utils
import { SIDE_FILL } from "../../../../components-dev/compare/utils";
import { columnShare, SIDES } from "../utils";
import { rangeLabel } from "../utils/weeks";

// Interfaces
import type { WeekPair } from "../interfaces";

interface WeekColumnsProps {
  weeks: WeekPair[];
  /** A value in full, for the hover text. */
  show: (v: number) => string;
  /** A value short enough to sit on its column. Left out, it is shown in full. */
  short?: (v: number) => string;
  /** The top of the scale, when two charts share one. Left out, it is the tallest here. */
  top?: number;
}

/** Both lists week by week, a pair of columns each, on one scale from zero, filling the height given. */
const WeekColumns = ({ weeks, show, short = show, top }: WeekColumnsProps) => {
  const names = useSideNames();
  const most = top ?? Math.max(...weeks.flatMap((w) => SIDES.map((s) => w.values[s] ?? 0)));
  const text = (value: number | null) => (value === null ? "—" : show(value));

  return (
    <div
      className="flex-1 min-h-0 grid grid-cols-4 text-center tabular-nums"
      role="img"
      aria-label={SIDES.map((s) => `${names[s]} by week: ${weeks.map((w) => text(w.values[s])).join(", ")}`).join(". ")}
    >
      {weeks.map((w) => (
        <div key={w.days.end} className="flex flex-col">
          <div className="flex-1 flex justify-center gap-1 border-b border-line_strong">
            {SIDES.map((s) => {
              const value = w.values[s];
              const share = columnShare(value ?? 0, most);
              return (
                <div key={s} className="w-[40%] max-w-[44px] flex flex-col items-center" title={`${names[s]} | ${rangeLabel(w.days)} | ${text(value)}`}>
                  <span style={{ flexGrow: 1 - share }} />
                  <span className="leading-4 font-semibold whitespace-nowrap">{value === null ? "—" : short(value)}</span>
                  <span className={`w-full rounded-t-[3px] ${share > 0 ? "min-h-[2px]" : ""} ${SIDE_FILL[s]}`} style={{ flexGrow: share }} />
                </div>
              );
            })}
          </div>
          <p className="pt-1">{rangeLabel(w.days).slice(0, 5)}</p>
        </div>
      ))}
    </div>
  );
};

export default WeekColumns;
