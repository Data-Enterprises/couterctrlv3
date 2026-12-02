// Utils
import { CTA_SEVERITY_CLASSES } from "../../../../../utils/severity";
import { formatRate, RATE_LABEL } from "../../utils/rates";
import { butterflyPair, ONLY_ONE_TONE, typeFindings } from "../utils";

// Interfaces
import type { TopCashier, TypeCompareRow } from "../interfaces";

// Components
import CtaStrip from "../../../../../components-dev/CtaStrip";
import ButterflyRow from "./ButterflyRow";
import TypeStoreCard from "./TypeStoreCard";

interface TypeCompareDetailProps {
  row: TypeCompareRow;
  hereName: string;
  theirsName: string;
  /** Who rang most of the type at each store, read from their lines; the counterpart's arrives after. */
  hereTop: TopCashier | null;
  theirsTop: TopCashier | null;
  theirsLoading: boolean;
}

/**
 * The picked type, the two stores side by side: the finding as bullets in the strip, a card per store with its week against
 * its usual, the rate, transactions and top cashier as mirrored bars, and the way into LP Investigate once it is built.
 */
const TypeCompareDetail = ({ row, hereName, theirsName, hereTop, theirsTop, theirsLoading }: TypeCompareDetailProps) => {
  const { here, theirs, metric } = row;
  const tone = here.grade === "ungraded" ? ONLY_ONE_TONE : CTA_SEVERITY_CLASSES[here.grade];
  const rate = butterflyPair(here.rate, theirs.rate, formatRate(here.rate, metric), formatRate(theirs.rate, metric), "bg-brand_navy/50");
  const trans = butterflyPair(
    here.totals?.trans ?? 0,
    theirs.totals?.trans ?? 0,
    String(here.totals?.trans ?? 0),
    String(theirs.totals?.trans ?? 0),
    "bg-brand_navy/50",
  );
  const topText = (t: TopCashier | null) => (t ? `${t.label} ${Math.round(t.share * 100)}%` : "—");
  // A cashier's share is already out of 100, so both bars are measured against the whole, not each other.
  const top = {
    here: { share: hereTop?.share ?? 0, text: topText(hereTop), tone: "bg-brand_navy" },
    theirs: { share: theirsTop?.share ?? 0, text: theirsLoading ? "…" : topText(theirsTop), tone: "bg-brand_navy" },
  };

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
      <div className="cc-scroll px-4 py-3.5 flex flex-col gap-3.5">
        <div className="grid grid-cols-2 gap-3">
          <TypeStoreCard name={hereName} side={here} metric={metric} />
          <TypeStoreCard name={theirsName} side={theirs} metric={metric} theirs />
        </div>
        <div className="flex flex-col gap-2.5 rounded-lg bg-fill_muted shadow-card px-3 py-3">
          <div className="grid grid-cols-[minmax(0,1fr)_112px_minmax(0,1fr)] gap-2.5 text-[12px] font-bold text-content">
            <span className="text-right truncate">{hereName}</span>
            <span />
            <span className="justify-self-start truncate bg-store_compare_tint px-1.5 rounded-sm">{theirsName}</span>
          </div>
          <ButterflyRow label={RATE_LABEL[metric]} here={rate.here} theirs={rate.theirs} />
          <ButterflyRow label="Transactions" here={trans.here} theirs={trans.theirs} />
          <ButterflyRow label="Top cashier" here={top.here} theirs={top.theirs} />
        </div>
        <button
          disabled
          title="LP Investigate is built next"
          className="cc-btn-primary self-end text-[12.5px] px-3.5 py-2 disabled:cursor-not-allowed disabled:opacity-50"
        >
          Investigate {row.type} &rsaquo;
        </button>
      </div>
    </div>
  );
};

export default TypeCompareDetail;
