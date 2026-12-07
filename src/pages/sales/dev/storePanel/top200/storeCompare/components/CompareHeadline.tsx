// Utils
import { money, OUTLINE_TONE } from "../../utils";

// Interfaces
import type { CompareTotals, divergenceByDept } from "../utils/topItemsCompare";

// Components
import CompareHead from "../../../../../../../components-dev/compare/CompareHead";
import PileBar from "../../../../../../../components-dev/compare/PileBar";
import CtaStrip from "../../../../../../../components-dev/CtaStrip";

interface CompareHeadlineProps {
  openStoreName: string;
  compareStoreName: string;
  totals: CompareTotals;
  /** Every item in either list, which the piles divide. */
  itemCount: number;
  byDept: ReturnType<typeof divergenceByDept>;
  onBack: () => void;
}

/** The comparison's head: Back, the bar of items in both lists and in one
 *  only, and the strip naming the departments where the lists differ. */
const CompareHeadline = ({
  openStoreName,
  compareStoreName,
  totals,
  itemCount,
  byDept,
  onBack,
}: CompareHeadlineProps) => {
  const differ = totals.onlyMine + totals.onlyTheirs;
  const pileTotal = Math.max(1, itemCount);

  return (
    <CompareHead
      onBack={onBack}
      headline={
        /* Three weights of one colour: the piles are counts of items, not the
           stores themselves; the row bars are where a store wears its colour. */
        <PileBar
          helpAnchor="top200-piles"
          segments={[
            {
              key: "both",
              label: `${totals.both} in both · ${money(totals.sharedMineSales)}`,
              share: totals.both / pileTotal,
              minPct: 12,
              tone: "text-custom-white bg-brand_navy",
            },
            ...(totals.onlyMine > 0
              ? [
                  {
                    key: "mine",
                    label: `${totals.onlyMine} only ${openStoreName}`,
                    share: totals.onlyMine / pileTotal,
                    minPct: 10,
                    tone: "text-content bg-brand_navy/25",
                  },
                ]
              : []),
            ...(totals.onlyTheirs > 0
              ? [
                  {
                    key: "theirs",
                    label: `${totals.onlyTheirs} only ${compareStoreName}`,
                    share: 0,
                    minPct: 0,
                    tone: "text-content bg-brand_navy/15",
                    grow: true,
                  },
                ]
              : []),
          ]}
        />
      }
    >
      {/* The anchor lives on a wrapper: CtaStrip takes no `data-help` and
          would drop it, leaving the help panel pointing at nothing. */}
      {byDept.length > 0 && (
        <div data-help="top200-outline" className="mt-2.5">
          <CtaStrip
            tone={OUTLINE_TONE}
            className="rounded-md border"
            label={
              <>
                The difference sits in{" "}
                <b>
                  {byDept
                    .slice(0, 3)
                    .map((d) => d.dept)
                    .join(", ")}
                </b>
              </>
            }
            trailing={`${differ} items`}
            detail={
              <span className="flex flex-col gap-2 text-[14px] leading-snug max-h-[45vh] overflow-y-auto">
                <span>
                  Of the {differ} items in one list and not the other, by
                  department:
                </span>
                <span className="flex flex-col gap-0.5">
                  {byDept.map((d) => (
                    <span key={d.dept}>
                      <span className="font-semibold tabular-nums">
                        {d.count}
                      </span>{" "}
                      {d.dept}
                    </span>
                  ))}
                </span>
                <span>
                  Counted over one-sided rows only. An item both stores carry is
                  not where they differ in stocking, however far apart the two
                  sizes are.
                </span>
              </span>
            }
          />
        </div>
      )}
    </CompareHead>
  );
};

export default CompareHeadline;
