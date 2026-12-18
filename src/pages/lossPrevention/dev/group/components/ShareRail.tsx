// Hooks
import { useMemo } from "react";
import { useLossPreventionCtx } from "../../hooks";
import { useStoreLines } from "../../hooks/lines";

// Utils
import { signedMeasure } from "../../utils";
import { exceptionRowsOf } from "../../utils/lines";
import { storeOfKey } from "../../utils/signals";
import { CTA_ICON, CTA_TONE } from "../utils";
import { isThisNew, whenDidItHappen, whichExceptions, whoRangIt } from "../utils/rail";

// Interfaces
import type { ShareRow } from "../../interfaces";

// Components
import CtaStrip from "../../../../../components-dev/CtaStrip";
import QuestionSection from "../../../../../components-dev/QuestionSection";
import Bar from "../../../../../components-dev/skeleton/Bar";
import SkeletonStatus from "../../../../../components-dev/skeleton/SkeletonStatus";

interface ShareRailProps {
  row: ShareRow;
  threshold: number;
  onOpenStore: () => void;
}

/** One store out of the share list: what its share move was worth, and four questions about it read from its own exception lines. */
const ShareRail = ({ row, threshold, onOpenStore }: ShareRailProps) => {
  const ctx = useLossPreventionCtx();
  const { storeid, store_number } = storeOfKey(row.key);
  const lines = useStoreLines(storeid, store_number);
  const week = useMemo(() => exceptionRowsOf(lines.week, ctx.typeFilter), [lines.week, ctx.typeFilter]);
  const usual = useMemo(() => exceptionRowsOf(lines.usual, ctx.typeFilter), [lines.usual, ctx.typeFilter]);
  const Icon = CTA_ICON[row.band];
  const ready = !lines.loading && !lines.error;
  const start = ctx.params.lpStart;

  return (
    <aside className="w-[313px] flex-shrink-0 border-l border-brand_navy/15 flex flex-col min-h-0 overflow-y-auto thin-scrollbar">
      <CtaStrip
        tone={CTA_TONE[row.band]}
        icon={<Icon className={`w-3.5 h-3.5 flex-shrink-0 ${CTA_TONE[row.band].text}`} />}
        label={row.label}
        detail={
          <>
            It took <span className="font-bold">{row.share.toFixed(1)}%</span> of the group&rsquo;s exceptions this week against the{" "}
            <span className="font-bold">{row.usualShare.toFixed(1)}%</span> it usually takes:{" "}
            <span className="font-bold">{signedMeasure(row.worth, ctx.metric)}</span> against its usual share.
          </>
        }
      />

      <div className="px-3 pt-1 pb-3 flex-1 flex flex-col">
        <div className="flex-1">
          {lines.error ? (
            <div className="cc-notice text-[12px] mt-2">{lines.error}</div>
          ) : !ready ? (
            <div aria-busy="true" className="flex flex-col gap-4 mt-2">
              <SkeletonStatus label="Reading this store's exceptions" />
              {Array.from({ length: 4 }, (_, i) => (
                <div key={i} className="flex flex-col gap-1.5">
                  <Bar w="45%" h={11} />
                  <Bar h={9} />
                  <Bar w="80%" h={9} />
                </div>
              ))}
            </div>
          ) : (
            <>
              <QuestionSection question="Is this new?" {...isThisNew(usual, start, ctx.metric, threshold)} />
              <QuestionSection question="When did it happen?" {...whenDidItHappen(week, usual, start, ctx.metric)} />
              <QuestionSection question="Which exceptions?" {...whichExceptions(week, usual, ctx.metric)} />
              <QuestionSection question="Who rang it?" {...whoRangIt(week, ctx.metric)} />
            </>
          )}
        </div>

        <button
          onClick={onOpenStore}
          className="mt-3 flex-shrink-0 w-full rounded-md bg-brand_navy text-custom-white text-[12.5px] font-semibold py-2.5 hover:bg-brand_navy_hover transition-colors"
        >
          Open Store Comparison
        </button>
      </div>
    </aside>
  );
};

export default ShareRail;
