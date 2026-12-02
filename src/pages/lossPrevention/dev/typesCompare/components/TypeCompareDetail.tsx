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
import TypeScorecard from "./TypeScorecard";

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
 * The picked type, the two stores side by side: the finding as bullets in the strip with Investigate beside it, a
 * scorecard of each store's week, what it is worth over its usual and its seven days, then the rate, transactions and
 * top cashier as bars split between the two stores, under the same labels.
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
        action={
          <button
            disabled
            title="LP Investigate is built next"
            className="cc-btn-primary text-[11.5px] leading-none px-2.5 py-[5px] whitespace-nowrap disabled:cursor-not-allowed disabled:opacity-50"
          >
            Investigate {row.type} &rsaquo;
          </button>
        }
      />
      {/* One table: the stores head the columns, a row per measure, then the split bars under the same labels. */}
      <div className="cc-scroll flex flex-col">
        <TypeScorecard
          hereName={hereName}
          theirsName={theirsName}
          here={here}
          theirs={theirs}
          metric={metric}
          hereDays={hereDays}
          theirsDays={theirsDays}
          threshold={threshold}
        />
        <div className="flex flex-col gap-2.5 pr-4 py-3">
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
      </div>
    </div>
  );
};

export default TypeCompareDetail;
