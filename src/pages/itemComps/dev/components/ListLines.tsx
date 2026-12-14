// Hooks
import { useSideNames } from "../hooks/report";

// Utils
import { SIDE_FILL } from "../../../../components-dev/compare/utils";
import { SIDE_STROKE, SIDES } from "../utils";
import { pairReadouts } from "../utils/lines";

// Interfaces
import type { ByPeriod, LoadState, Readout, WeekPair } from "../interfaces";

// Components
import WeekLines from "./WeekLines";

interface ListLinesProps {
  weeks: ByPeriod<WeekPair[]>;
  prior: LoadState;
  /** What the lines count, for the tooltip. */
  what: string;
  /** A fuller tooltip for each week, by the day it ends. Left out, it is the two values. */
  readouts?: Record<string, Readout>;
  /** A value in full, then on the scale and beside the end of its line where those are shorter. */
  show: (v: number) => string;
  tick?: (v: number) => string;
  end?: (v: number) => string;
  narrow?: boolean;
}

/** Both lists week by week, a line each in its own colour. */
const ListLines = ({
  weeks,
  prior,
  what,
  readouts,
  show,
  tick = show,
  end = show,
  narrow,
}: ListLinesProps) => {
  const names = useSideNames();
  const asWeeks = (pairs: WeekPair[]) =>
    pairs.map(({ days, values }) => ({
      days,
      values: SIDES.map((s) => values[s]),
    }));
  return (
    <WeekLines
      lines={SIDES.map((s) => ({
        name: names[s],
        fill: SIDE_FILL[s],
        stroke: SIDE_STROKE[s],
      }))}
      weeks={{ now: asWeeks(weeks.now), prior: asWeeks(weeks.prior) }}
      prior={prior}
      readouts={
        readouts ?? pairReadouts([...weeks.prior, ...weeks.now], what, show)
      }
      show={show}
      tick={tick}
      end={end}
      narrow={narrow}
    />
  );
};

export default ListLines;
