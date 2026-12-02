// Utils
import { CTA_SEVERITY_CLASSES } from "../../../../../utils/severity";
import { formatRate, RATE_LABEL } from "../../utils/rates";
import { ONLY_ONE_TONE, splitShare, typeFindings } from "../utils";

// Interfaces
import type { BarRow } from "../../interfaces";
import type { TopCashier, TypeCompareRow } from "../interfaces";

// Components
import CtaStrip from "../../../../../components-dev/CtaStrip";
import SplitBarRow from "./SplitBarRow";
import TypeStoreCard from "./TypeStoreCard";

interface TypeCompareDetailProps {
  row: TypeCompareRow;
  hereName: string;
  theirsName: string;
  /** Who rang most of the type at each store, read from their lines; the counterpart's arrives after. */
  hereTop: TopCashier | null;
  theirsTop: TopCashier | null;
  theirsLoading: boolean;
  /** The type's seven days at each store, against each weekday's usual. */
  hereDays: BarRow[];
  theirsDays: BarRow[];
  threshold: number;
}

/**
 * The picked type, the two stores side by side: the finding as bullets in the strip, a section per store with its week,
 * what it is worth over its usual and its seven days, the rate, transactions and top cashier as bars split between the
 * two stores, and the way into LP Investigate once it is built.
 */
const TypeCompareDetail = ({
  row,
  hereName,
  theirsName,
  hereTop,
  theirsTop,
  theirsLoading,
  hereDays,
  theirsDays,
  threshold,
}: TypeCompareDetailProps) => {
  const { here, theirs, metric } = row;
  const tone = here.grade === "ungraded" ? ONLY_ONE_TONE : CTA_SEVERITY_CLASSES[here.grade];
  const hereTrans = here.totals?.trans ?? 0;
  const theirsTrans = theirs.totals?.trans ?? 0;
  const topText = (t: TopCashier | null) => (t ? `${t.label} ${Math.round(t.share * 100)}%` : "—");

  return (
    <div className="flex-1 min-w-0 flex flex-col min-h-0">
      <CtaStrip
        tone={tone}
        label={`${row.type}: here against ${theirsName}`}
        detail={
          <ul className="list-disc pl-4 flex flex-col gap-0.5">
            {typeFindings(row, theirsName).map((f) => (
              <li key={f}>{f}</li>
            ))}
          </ul>
        }
      />
      {/* Sectioned with the house's subtle rules rather than boxed: the two stores, then the split bars. */}
      <div className="cc-scroll flex flex-col">
        <div className="grid grid-cols-2 divide-x divide-brand_navy/15 border-b border-brand_navy/15">
          <TypeStoreCard name={hereName} side={here} metric={metric} days={hereDays} threshold={threshold} />
          <TypeStoreCard name={theirsName} side={theirs} metric={metric} days={theirsDays} threshold={threshold} theirs />
        </div>
        <div className="flex flex-col gap-2.5 px-4 py-3.5">
          <div className="grid grid-cols-[88px_minmax(0,1fr)] gap-2.5 text-[12px] font-bold text-content">
            <span />
            {/* Each name over its own end of the bars, "vs" between them. */}
            <span className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2 min-w-0">
              <span className="truncate">{hereName}</span>
              <span className="font-normal">vs</span>
              <span className="truncate justify-self-end bg-fill_track_strong px-1.5 rounded-sm">{theirsName}</span>
            </span>
          </div>
          <SplitBarRow
            label={RATE_LABEL[metric]}
            share={splitShare(here.rate, theirs.rate)}
            hereText={formatRate(here.rate, metric)}
            theirsText={formatRate(theirs.rate, metric)}
          />
          <SplitBarRow label="Trans" share={splitShare(hereTrans, theirsTrans)} hereText={String(hereTrans)} theirsText={String(theirsTrans)} />
          <SplitBarRow
            label="Top cashier"
            share={splitShare(hereTop?.share ?? 0, theirsTop?.share ?? 0)}
            hereText={topText(hereTop)}
            theirsText={theirsLoading ? "…" : topText(theirsTop)}
          />
        </div>
        <button
          disabled
          title="LP Investigate is built next"
          className="cc-btn-primary self-end mx-4 mb-3.5 text-[12.5px] px-3.5 py-2 disabled:cursor-not-allowed disabled:opacity-50"
        >
          Investigate {row.type} &rsaquo;
        </button>
      </div>
    </div>
  );
};

export default TypeCompareDetail;
