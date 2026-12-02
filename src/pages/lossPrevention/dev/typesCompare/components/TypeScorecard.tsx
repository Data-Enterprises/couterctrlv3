// Utils
import { formatChange, formatWhole, GRADE_PILL } from "../../utils";
import { formatRate, RATE_LABEL } from "../../utils/rates";

// Interfaces
import type { ReactNode } from "react";
import type { LpMetric } from "../../../../../features/dev/devLossPreventionSlice";
import type { BarRow } from "../../interfaces";
import type { TopCashier, TypeSide } from "../interfaces";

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
  hereTop: TopCashier | null;
  theirsTop: TopCashier | null;
  /** The counterpart's lines are still on their way. */
  theirsLoading: boolean;
}

/**
 * The picked type as a scorecard: a column per store (the counterpart's lightly shaded), a row per measure: this
 * week with its change and baseline, its rate and transactions against theirs, its top cashier, and its seven days
 * filling the height that is left.
 */
const TypeScorecard = ({
  hereName,
  theirsName,
  here,
  theirs,
  metric,
  hereDays,
  theirsDays,
  threshold,
  hereTop,
  theirsTop,
  theirsLoading,
}: TypeScorecardProps) => {
  const vs = (now: ReactNode, was: string | null) => (
    <>
      <span className="text-[15px] font-bold text-content tabular-nums">{now}</span>
      {was !== null && <span className="text-[12px] text-content tabular-nums">vs {was}</span>}
    </>
  );
  const week = (s: TypeSide) => (
    <span className="flex flex-col gap-1 py-2">
      <span className="flex items-baseline gap-2">
        <span className="text-[22px] font-bold leading-none text-content tabular-nums">{s.totals ? formatWhole(s.now, metric) : "None"}</span>
        <span className={`text-[12px] cc-tag ${GRADE_PILL[s.grade]}`}>{s.pct === null ? "no usual" : formatChange(s.pct)}</span>
      </span>
      <span className="text-[12px] text-content tabular-nums">
        {s.usualNow === null ? "no baseline yet" : `vs baseline ${formatWhole(s.usualNow, metric)}`}
      </span>
    </span>
  );
  const rate = (s: TypeSide) => vs(formatRate(s.rate, metric), s.usualRate === null ? null : formatRate(s.usualRate, metric));
  const trans = (s: TypeSide) => vs(s.totals?.trans ?? 0, s.usual ? String(Math.round(s.usual.trans)) : null);
  const top = (t: TopCashier | null, loading = false) =>
    loading ? (
      <span className="text-[12px] text-content">…</span>
    ) : t ? (
      vs(t.label, null)
    ) : (
      <span className="text-[12px] text-content">—</span>
    );
  const share = (t: TopCashier | null) => (t ? <span className="text-[12px] text-content tabular-nums">{Math.round(t.share * 100)}%</span> : null);
  const rows: [string, ReactNode, ReactNode][] = [
    ["This week", week(here), week(theirs)],
    [RATE_LABEL[metric], rate(here), rate(theirs)],
    ["Trans", trans(here), trans(theirs)],
    [
      "Top cashier",
      <>
        {top(hereTop)}
        {share(hereTop)}
      </>,
      <>
        {top(theirsTop, theirsLoading)}
        {!theirsLoading && share(theirsTop)}
      </>,
    ],
  ];
  const cell = "flex items-center gap-2 px-3 min-h-[42px] border-t border-brand_navy/15 min-w-0";

  return (
    <div className="flex-1 min-h-[300px] grid grid-cols-[104px_minmax(0,1fr)_minmax(0,1fr)] grid-rows-[auto_auto_auto_auto_auto_minmax(64px,1fr)]">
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
