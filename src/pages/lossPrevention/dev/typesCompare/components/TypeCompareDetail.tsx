// Utils
import { CTA_SEVERITY_CLASSES } from "../../../../../utils/severity";
import { formatChange, formatMeasure, GRADE_PILL } from "../../utils";
import { formatRate, RATE_LABEL } from "../../utils/rates";
import { ONLY_ONE_TONE } from "../utils";

// Interfaces
import type { ReactNode } from "react";
import type { TypeCompareRow } from "../interfaces";

// Components
import CtaStrip from "../../../../../components-dev/CtaStrip";

interface TypeCompareDetailProps {
  row: TypeCompareRow;
  hereName: string;
  theirsName: string;
  /** Who rang most of the type at each store, read from their lines. */
  hereTop: string;
  theirsTop: string;
}

/** The picked type, the two stores side by side, and the way into LP Investigate once it is built. */
const TypeCompareDetail = ({ row, hereName, theirsName, hereTop, theirsTop }: TypeCompareDetailProps) => {
  const { here, theirs, metric } = row;
  const tone = here.grade === "ungraded" ? ONLY_ONE_TONE : CTA_SEVERITY_CLASSES[here.grade];
  const lines: { label: string; here: ReactNode; theirs: ReactNode }[] = [
    { label: "This week", here: <b>{formatMeasure(here.now, metric)}</b>, theirs: formatMeasure(theirs.now, metric) },
    {
      label: "Usual",
      here: here.usualNow === null ? "—" : formatMeasure(here.usualNow, metric),
      theirs: theirs.usualNow === null ? "—" : formatMeasure(theirs.usualNow, metric),
    },
    {
      label: "vs usual",
      here: <span className={`text-[11.5px] cc-tag ${GRADE_PILL[here.grade]}`}>{here.pct === null ? "no usual" : formatChange(here.pct)}</span>,
      theirs: <span className={`text-[11.5px] cc-tag ${GRADE_PILL[theirs.grade]}`}>{theirs.pct === null ? "no usual" : formatChange(theirs.pct)}</span>,
    },
    { label: RATE_LABEL[metric], here: formatRate(here.rate, metric), theirs: formatRate(theirs.rate, metric) },
    { label: "Transactions", here: here.totals?.trans ?? 0, theirs: theirs.totals?.trans ?? 0 },
    { label: "Top cashier", here: hereTop, theirs: theirsTop },
  ];

  return (
    <div className="flex-1 min-w-0 flex flex-col">
      <CtaStrip
        tone={tone}
        label={`${row.type}: here against ${theirsName}`}
        detail={
          <>
            {hereName} {here.pct === null ? "has no usual week for it" : `is ${formatChange(here.pct)} on its usual`};{" "}
            {theirsName} {theirs.pct === null ? "has no usual week for it" : `is ${formatChange(theirs.pct)}`}.
          </>
        }
      />
      <div className="px-4 py-3 flex flex-col">
        <div className="grid grid-cols-[110px_minmax(0,1fr)_minmax(0,1fr)] gap-3 pb-1.5 border-b border-brand_navy/15 text-[11px] cc-caps-strong">
          <span />
          <span className="truncate">{hereName}</span>
          <span className="truncate bg-store_compare_tint px-1.5 rounded-sm">{theirsName}</span>
        </div>
        {lines.map((l) => (
          <div key={l.label} className="grid grid-cols-[110px_minmax(0,1fr)_minmax(0,1fr)] gap-3 items-center py-2 border-b border-line_hair text-[12.5px] text-content tabular-nums">
            <span>{l.label}</span>
            <span className="min-w-0 truncate">{l.here}</span>
            <span className="min-w-0 truncate">{l.theirs}</span>
          </div>
        ))}
        <button
          disabled
          title="LP Investigate is built next"
          className="cc-btn-primary self-end mt-3 text-[12.5px] px-3.5 py-2 disabled:cursor-not-allowed disabled:opacity-50"
        >
          Investigate {row.type} &rsaquo;
        </button>
      </div>
    </div>
  );
};

export default TypeCompareDetail;
