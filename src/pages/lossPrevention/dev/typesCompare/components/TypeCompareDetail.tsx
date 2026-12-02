// Utils
import { CTA_SEVERITY_CLASSES } from "../../../../../utils/severity";
import { ONLY_ONE_TONE, typeFindings } from "../utils";

// Interfaces
import type { BarRow } from "../../interfaces";
import type { TopCashier, TypeCompareRow } from "../interfaces";

// Components
import CtaStrip from "../../../../../components-dev/CtaStrip";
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
 * The picked type, the two stores side by side: the finding as bullets in the strip with Investigate beside it, then
 * a scorecard with a row per measure and a column per store.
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
  const tone = row.here.grade === "ungraded" ? ONLY_ONE_TONE : CTA_SEVERITY_CLASSES[row.here.grade];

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
      <div className="cc-scroll flex flex-col">
        <TypeScorecard
          hereName={hereName}
          theirsName={theirsName}
          here={row.here}
          theirs={row.theirs}
          metric={row.metric}
          hereDays={hereDays}
          theirsDays={theirsDays}
          threshold={threshold}
          hereTop={hereTop}
          theirsTop={theirsTop}
          theirsLoading={theirsLoading}
        />
      </div>
    </div>
  );
};

export default TypeCompareDetail;
