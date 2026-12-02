// Utils
import { hourRangeLabel } from "../../../../../utils/exceptionLines";
import { formatChange, formatMeasure, GRADE_PILL, signedMeasure } from "../../utils";

// Interfaces
import type { ReactNode } from "react";
import type { LpMetric } from "../../../../../features/dev/devLossPreventionSlice";
import type { HourPair, HourSide } from "../interfaces";

interface HourReadoutProps {
  pair: HourPair;
  metric: LpMetric;
  theirsName: string;
}

/** The picked hour, both stores side by side, laid out as the Summary hour tooltip, and what the hour's gap is worth. */
const HourReadout = ({ pair, metric, theirsName }: HourReadoutProps) => {
  const pill = (s: HourSide) => (
    <span className={`text-[11.5px] cc-tag ${GRADE_PILL[s.grade]}`}>{s.pct === null ? "no usual" : formatChange(s.pct)}</span>
  );
  const rows: [string, ReactNode, ReactNode][] = [
    ["Exceptions", formatMeasure(pair.here.now, metric), formatMeasure(pair.theirs.now, metric)],
    [
      "Usual",
      pair.here.usual === null ? "—" : formatMeasure(pair.here.usual, metric),
      pair.theirs.usual === null ? "—" : formatMeasure(pair.theirs.usual, metric),
    ],
    ["vs usual", pill(pair.here), pill(pair.theirs)],
    ["Share of the week", `${pair.here.share.toFixed(1)}%`, `${pair.theirs.share.toFixed(1)}%`],
    ["Transactions", pair.here.trans, pair.theirs.trans],
  ];
  const gap = pair.here.now - pair.theirs.now;

  return (
    <div className="w-[280px] flex-shrink-0 border-l border-brand_navy/15 p-3.5 flex flex-col gap-1.5 text-[13px] text-content">
      <span className="text-[14px] font-bold mb-1">{hourRangeLabel(pair.hour)}</span>
      <div className="grid grid-cols-[minmax(0,1fr)_72px_84px] gap-x-3 text-[11px] cc-caps-strong pb-1 border-b border-line_hair">
        <span />
        <span className="text-right">Here</span>
        <span className="text-right truncate">{theirsName}</span>
      </div>
      {rows.map(([label, here, theirs]) => (
        <div key={label} className="grid grid-cols-[minmax(0,1fr)_72px_84px] gap-x-3 items-center leading-relaxed tabular-nums">
          <span>{label}</span>
          <span className="text-right font-semibold">{here}</span>
          <span className="text-right font-semibold">{theirs}</span>
        </div>
      ))}
      <div
        className={`mt-2 px-2.5 py-2 rounded-md font-semibold ${
          gap > 0
            ? "bg-delta_negative_bg text-delta_negative_text"
            : gap < 0
              ? "bg-delta_positive_bg text-delta_positive_text"
              : "bg-fill_muted text-content"
        }`}
      >
        {gap === 0 ? `Level with ${theirsName} in this hour` : `${signedMeasure(gap, metric)} against ${theirsName} in this hour`}
      </div>
    </div>
  );
};

export default HourReadout;
