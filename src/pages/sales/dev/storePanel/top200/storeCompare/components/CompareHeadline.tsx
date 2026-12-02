// Utils
import { money, OUTLINE_TONE } from "../../utils";

// Interfaces
import type { CompareTotals, divergenceByDept } from "../utils/topItemsCompare";

// Components
import CompareHead from "../../../../../../../components-dev/compare/CompareHead";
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
        <span
          data-help="top200-piles"
          className="flex-1 flex h-[30px] rounded-md overflow-hidden bg-bkg text-[12px] font-semibold"
        >
          <span
            className="flex items-center px-2.5 text-custom-white whitespace-nowrap overflow-hidden bg-brand_navy"
            style={{
              width: `${Math.max(12, (totals.both / pileTotal) * 100)}%`,
            }}
          >
            <span className="truncate">
              {totals.both} in both · {money(totals.sharedMineSales)}
            </span>
          </span>
          {/* Three weights of one colour: solid, a quarter, a tenth, all with
              dark text on the two tints. The piles are COUNTS of items, not
              the stores themselves -- the row bars are where a store wears its
              own colour. */}
          {totals.onlyMine > 0 && (
            <span
              className="flex items-center px-2.5 text-content whitespace-nowrap overflow-hidden bg-brand_navy/25"
              style={{
                width: `${Math.max(10, (totals.onlyMine / pileTotal) * 100)}%`,
              }}
            >
              <span className="truncate">
                {totals.onlyMine} only {openStoreName}
              </span>
            </span>
          )}
          {totals.onlyTheirs > 0 && (
            <span className="flex items-center px-2.5 flex-1 text-content whitespace-nowrap overflow-hidden bg-brand_navy/15">
              <span className="truncate">
                {totals.onlyTheirs} only {compareStoreName}
              </span>
            </span>
          )}
        </span>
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
              <span className="flex flex-col gap-2 text-[13px] leading-snug max-h-[45vh] overflow-y-auto">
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
