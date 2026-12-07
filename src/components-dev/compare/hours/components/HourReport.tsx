// Utils
import { CTA_SEVERITY_CLASSES } from "../../../../utils/severity";
import { COMPARE_NOTE_TONE } from "../../utils";
import { fullFigure, hourFindings, hourGates, hourRange, hourTone, signedFigure } from "../utils";

// Interfaces
import type { ReactNode } from "react";
import type { HourBreakdown, HourCompareRow, HourValues, HourWords } from "../interfaces";

// Components
import { CheckCircleIcon, ExclamationCircleIcon, ExclamationTriangleIcon } from "@heroicons/react/20/solid";
import CtaStrip from "../../../CtaStrip";
import Block from "../../Block";
import Measure from "../../Measure";
import Tile from "../../Tile";
import PairedLines from "./PairedLines";

interface HourReportProps {
  row: HourCompareRow;
  /** The hour as a share of each store's day. */
  share: HourValues;
  words: HourWords;
  mineName: string;
  theirsName: string;
  /** The page's way in from the hour (Investigate), beside the checks. */
  action?: ReactNode;
  breakdown: HourBreakdown | null;
  footNote: string;
}

/**
 * The picked hour as a report, as the Types and Sub dept comparisons: the strip with the finding behind it, three
 * checks with the page's action beside them, then this hour against the counterpart and its breakdown.
 */
const HourReport = ({ row, share, words, mineName, theirsName, action, breakdown, footNote }: HourReportProps) => {
  const tone = hourTone(row, words.better);
  const cta = tone === "none" ? COMPARE_NOTE_TONE : CTA_SEVERITY_CLASSES[tone];
  const Icon = tone === "critical" ? ExclamationTriangleIcon : tone === "watch" ? ExclamationCircleIcon : tone === "healthy" ? CheckCircleIcon : null;
  const full = (v: number) => fullFigure(v, words.unit);
  const verdict =
    row.mine === 0 && row.theirs === 0 ? "neither store rang anything" : `${signedFigure(row.mine - row.theirs, full)} against ${words.theirsShort}`;

  return (
    <div className="flex-1 min-w-0 flex flex-col overflow-hidden">
      <CtaStrip
        tone={cta}
        icon={Icon ? <Icon className={`w-4 h-4 flex-shrink-0 ${cta.text}`} /> : null}
        label={
          <>
            <span className="text-[14px]">{hourRange(row.hour)}</span> | {verdict}
          </>
        }
        detail={
          <ul className="list-disc pl-4 flex flex-col gap-0.5">
            {hourFindings(row, share, words).map((f) => (
              <li key={f}>{f}</li>
            ))}
          </ul>
        }
      />

      <div className="flex-1 min-h-0 overflow-auto thin-scrollbar px-4 py-3 flex flex-col">
        <Block title="Where it breaks down" action={action}>
          <div className="grid grid-cols-3 gap-2.5">
            {hourGates(row, share, words).map((g) => (
              <Tile key={g.label} gate={g} />
            ))}
          </div>
        </Block>

        <Block title={`This hour against ${theirsName}`}>
          <div className="flex flex-col gap-2.5">
            <Measure title={words.measureName ?? words.metricName} mine={row.mine} theirs={row.theirs} us={mineName} them={theirsName} fmt={full} better={words.better} />
            <Measure
              title="Transactions"
              mine={row.mineTrans}
              theirs={row.theirsTrans}
              us={mineName}
              them={theirsName}
              fmt={(v) => fullFigure(v, "count")}
              better={words.better}
            />
            {breakdown && breakdown.lines.length > 0 && (
              <PairedLines breakdown={breakdown} mineShort={words.mineShort} theirsShort={words.theirsShort} fmt={full} />
            )}
          </div>
        </Block>

        <div className="mt-auto pt-3">
          <p className="text-[10.5px] text-content/95 leading-snug border-t border-brand_navy/15 pt-2.5">{footNote}</p>
        </div>
      </div>
    </div>
  );
};

export default HourReport;
