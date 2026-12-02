// Utils
import { formatChange, formatWhole, GRADE_PILL } from "../../utils";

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
 * week with its change, this week against its baseline, and its seven days filling the height that is left.
 */
const TypeScorecard = ({ hereName, theirsName, here, theirs, metric, hereDays, theirsDays, threshold }: TypeScorecardProps) => {
  const week = (s: TypeSide) => (
    <>
      <span className="text-[22px] font-bold leading-none text-content tabular-nums">{s.totals ? formatWhole(s.now, metric) : "None"}</span>
      <span className={`text-[12px] cc-tag ${GRADE_PILL[s.grade]}`}>{s.pct === null ? "no usual" : formatChange(s.pct)}</span>
    </>
  );
  const baseline = (s: TypeSide) =>
    s.usualNow === null ? (
      <span className="text-[12px] text-content">no baseline yet</span>
    ) : (
      <span className="text-[13px] font-semibold text-content tabular-nums">
        {s.totals ? formatWhole(s.now, metric) : "None"} <span className="font-normal">vs</span> {formatWhole(s.usualNow, metric)}
      </span>
    );
  const rows: [string, ReactNode, ReactNode][] = [
    ["This week", week(here), week(theirs)],
    ["vs baseline", baseline(here), baseline(theirs)],
  ];
  const cell = "flex items-center gap-2 px-3 min-h-[38px] border-t border-brand_navy/15 min-w-0";

  return (
    <div className="flex-1 min-h-[230px] grid grid-cols-[96px_minmax(0,1fr)_minmax(0,1fr)] grid-rows-[auto_auto_auto_minmax(64px,1fr)] border-b border-brand_navy/15">
      <span />
      <span className="px-3 pt-2.5 pb-1.5 min-w-0">
        <span className="block text-[11px] cc-caps-strong truncate">{hereName}</span>
      </span>
      <span className="px-3 pt-2.5 pb-1.5 min-w-0 bg-fill_track_strong/25">
        <span className="inline-block max-w-full text-[11px] cc-caps-strong truncate bg-fill_track_strong px-1.5 rounded-sm">{theirsName}</span>
      </span>
      {rows.map(([label, mine, theirsCell]) => (
        <div key={label} className="contents">
          <span className={`${cell} text-[10.5px] cc-caps-strong`}>{label}</span>
          <span className={cell}>{mine}</span>
          <span className={`${cell} bg-fill_track_strong/25`}>{theirsCell}</span>
        </div>
      ))}
      {/* The seven days take the cell's width and whatever height the panel has left. */}
      <span className="flex items-center px-3 border-t border-brand_navy/15 text-[10.5px] cc-caps-strong">Seven days</span>
      <span className="flex px-3 py-2.5 border-t border-brand_navy/15 min-w-0">
        <TypeWeekChart days={hereDays} threshold={threshold} />
      </span>
      <span className="flex px-3 py-2.5 border-t border-brand_navy/15 min-w-0 bg-fill_track_strong/25">
        <TypeWeekChart days={theirsDays} threshold={threshold} />
      </span>
    </div>
  );
};

export default TypeScorecard;
