// Utils
import { formatChange, formatWhole, GRADE_PILL, overUnder } from "../../utils";

// Interfaces
import type { ReactNode } from "react";
import type { LpMetric } from "../../../../../features/dev/devLossPreventionSlice";
import type { BarRow } from "../../interfaces";
import type { TypeSide } from "../interfaces";

// Components
import TypeWeekChart from "./TypeWeekChart";

interface TypeScorecardProps {
  hereName: string;
  theirsName: string;
  here: TypeSide;
  theirs: TypeSide;
  metric: LpMetric;
  hereDays: BarRow[];
  theirsDays: BarRow[];
  threshold: number;
}

/**
 * The picked type as a scorecard: a column per store (the counterpart's lightly shaded), a row per measure: this
 * week with its change, what it is worth over its usual, and its seven days.
 */
const TypeScorecard = ({ hereName, theirsName, here, theirs, metric, hereDays, theirsDays, threshold }: TypeScorecardProps) => {
  const week = (s: TypeSide) => (
    <>
      <span className="text-[22px] font-bold leading-none text-content tabular-nums">{s.totals ? formatWhole(s.now, metric) : "None"}</span>
      <span className={`text-[12px] cc-tag ${GRADE_PILL[s.grade]}`}>{s.pct === null ? "no usual" : formatChange(s.pct)}</span>
    </>
  );
  const over = (s: TypeSide) =>
    s.usualNow === null ? (
      <span className="text-[12px] text-content">no usual week</span>
    ) : (
      <>
        <span className={`text-[13px] font-bold tabular-nums ${s.now >= s.usualNow ? "text-delta_negative_text" : "text-delta_positive_text"}`}>
          {overUnder(s.now, s.usualNow, metric)}
        </span>
        <span className="text-[12px] text-content">of a usual {formatWhole(s.usualNow, metric)}</span>
      </>
    );
  const rows: [string, ReactNode, ReactNode][] = [
    ["This week", week(here), week(theirs)],
    ["Over usual", over(here), over(theirs)],
    ["Seven days", <TypeWeekChart key="h" days={hereDays} threshold={threshold} />, <TypeWeekChart key="t" days={theirsDays} threshold={threshold} />],
  ];

  return (
    <div className="grid grid-cols-[96px_minmax(0,1fr)_minmax(0,1fr)] border-b border-brand_navy/15">
      <span />
      <span className="px-3 pt-2.5 pb-1.5 min-w-0">
        <span className="block text-[11px] cc-caps-strong truncate">{hereName}</span>
      </span>
      <span className="px-3 pt-2.5 pb-1.5 min-w-0 bg-fill_track_strong/25">
        <span className="inline-block max-w-full text-[11px] cc-caps-strong truncate bg-fill_track_strong px-1.5 rounded-sm">{theirsName}</span>
      </span>
      {rows.map(([label, mine, theirsCell]) => (
        <div key={label} className="contents">
          <span className="flex items-center px-3 min-h-[38px] border-t border-brand_navy/15 text-[10.5px] cc-caps-strong">{label}</span>
          <span className="flex items-center gap-2 px-3 min-h-[38px] border-t border-brand_navy/15 min-w-0">{mine}</span>
          <span className="flex items-center gap-2 px-3 min-h-[38px] border-t border-brand_navy/15 min-w-0 bg-fill_track_strong/25">{theirsCell}</span>
        </div>
      ))}
    </div>
  );
};

export default TypeScorecard;
