// Utils
import { severityDotClass } from "../../../../../../utils/severity";
import { COMPARE_NOTE_TONE } from "../../../../../../components-dev/compare/utils";
import { money, word } from "../utils";

// Interfaces
import type { buildReport, hashTotals } from "../../../utils/deptReport";

// Components
import CompareHead from "../../../../../../components-dev/compare/CompareHead";
import OnlyOneStoreNote from "../../../../../../components-dev/compare/OnlyOneStoreNote";
import PileBar from "../../../../../../components-dev/compare/PileBar";
import CtaStrip from "../../../../../../components-dev/CtaStrip";
import PageInfoButton from "../../../../../../components-dev/PageInfoButton";
import ConcentratedNote from "./ConcentratedNote";
import HashNote from "./HashNote";

interface DeptCompareHeaderProps {
  report: ReturnType<typeof buildReport>;
  /** What both stores leave out of net sales; null until the counterpart
   *  is in. */
  hash: ReturnType<typeof hashTotals> | null;
  compareStoreName: string;
  onBack: () => void;
}

/** The department comparison's head: Back, how far behind or ahead the store
 *  is, the behind and ahead piles, and the strip with the working behind
 *  them. */
const DeptCompareHeader = ({
  report,
  hash,
  compareStoreName,
  onBack,
}: DeptCompareHeaderProps) => {
  const {
    shown,
    folded,
    underTotal,
    overTotal,
    netGap,
    onlyMine,
    onlyTheirs,
    onlyMineTotal,
    onlyTheirsTotal,
  } = report;

  /** The three things the strip under the bar can say. Named here because the
   *  strip has to know whether it has anything to say at all before it
   *  decides what to put on its own label. */
  const concentrated = underTotal > 0 && shown.length > 0;
  const notComparedShown = onlyMine.length > 0 || onlyTheirs.length > 0;
  const hashShown = hash !== null && (hash.mine !== 0 || hash.theirs !== 0);

  return (
    <CompareHead
      onBack={onBack}
      vsName={compareStoreName}
      right={
        <PageInfoButton
          page="sales"
          variant="light"
          title="How a department is checked"
          className="flex-shrink-0 -my-1"
        />
      }
      headline={
        /* The net first: it is the figure the Compare tab sent the reader here
           with. A store $118K behind in one set of departments and $117K ahead
           in another is not $73K down. */
        <p className="text-[16.5px] font-bold leading-snug text-content truncate">
          {netGap < 0 ? (
            <>
              Behind by{" "}
              <span className="text-delta_negative_text">{money(-netGap)}</span>
            </>
          ) : netGap > 0 ? (
            <>
              Ahead by{" "}
              <span className="text-delta_positive_text">{money(netGap)}</span>
            </>
          ) : (
            <>Level with {compareStoreName}</>
          )}
        </p>
      }
    >
      {underTotal > 0 && (
        /* The two piles the net is made of, both written where they are drawn.
           One bar split into "5 departments / 21 others" was a share of the
           behind pile -- a percentage of a figure the reader had not been
           given. */
        <PileBar
          className="mt-2.5"
          segments={[
            {
              key: "behind",
              label: `${money(underTotal)} behind`,
              share: underTotal / (underTotal + overTotal),
              minPct: 12,
              tone: `text-custom-white ${severityDotClass.critical}`,
            },
            ...(overTotal > 0
              ? [
                  {
                    key: "ahead",
                    label: `${money(overTotal)} ahead`,
                    share: 0,
                    minPct: 0,
                    tone: `text-custom-white ${severityDotClass.healthy}`,
                    grow: true,
                  },
                ]
              : []),
          ]}
        />
      )}

      {/*
        Everything the bar cannot say, behind one strip.

        These were three stacked sentences under the bar. Together they ran to
        four lines of 11.5px type and pushed the two panels below them down the
        screen -- so the list a reader came here to scan started lower the
        more there was to explain, and the explanation was set in the smallest
        type on the page.

        As a CtaStrip it lays OVER the panels instead of moving them, which is
        the house rule for these, and the sentences get a size worth reading
        because the room is no longer rationed.

        Closed by default, per the same rule. The bar above already carries
        the finding; this is the working behind it.
      */}
      {(concentrated || notComparedShown || hashShown) && (
        <CtaStrip
          tone={COMPARE_NOTE_TONE}
          className="mt-1.5 rounded-md border"
          label={
            notComparedShown ? (
              /* Counted, not totalled. Adding onlyMine to onlyTheirs makes a
                 figure that is nobody's sales and no kind of gap -- one pile
                 is this store's, the other is the counterpart's -- and set
                 under "Behind by $53,758.56" it read as money missing from
                 that. It is not, and it never included the hash departments
                 either. The count is exact and the detail has both figures
                 with their stores attached. */
              <>
                <span className="font-bold tabular-nums">
                  {onlyMine.length + onlyTheirs.length}
                </span>{" "}
                {onlyMine.length + onlyTheirs.length === 1
                  ? "department is"
                  : "departments are"}{" "}
                carried by only one of the two stores
              </>
            ) : concentrated ? (
              <>
                {word(shown.length)}{" "}
                {shown.length === 1 ? "department holds" : "departments hold"}{" "}
                <span className="font-bold tabular-nums">
                  {money(shown.reduce((t, r) => t - r.gap, 0))}
                </span>{" "}
                of the gap
              </>
            ) : (
              <>Some sales are outside net sales at both stores</>
            )
          }
          trailing={notComparedShown ? "Not compared" : "Breakdown"}
          detail={
            /* Capped and scrollable: naming every department means this can run
               long on a pair of stores that share little, and the overlay must
               not reach past the panel it is laid over. */
            <span className="flex flex-col gap-2 text-[13px] leading-snug max-h-[45vh] overflow-y-auto">
              {concentrated && (
                <ConcentratedNote
                  shown={shown}
                  folded={folded}
                  underTotal={underTotal}
                />
              )}
              {notComparedShown && (
                <OnlyOneStoreNote
                  what="departments only one store carries"
                  onlyMine={onlyMine.map((r) => r.name)}
                  onlyTheirs={onlyTheirs.map((r) => r.name)}
                  mineWorth={money(onlyMineTotal)}
                  theirsWorth={money(onlyTheirsTotal)}
                  compareStoreName={compareStoreName}
                />
              )}
              {hashShown && hash && (
                <HashNote hash={hash} compareStoreName={compareStoreName} />
              )}
            </span>
          }
        />
      )}
    </CompareHead>
  );
};

export default DeptCompareHeader;
