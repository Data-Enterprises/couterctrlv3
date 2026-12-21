// Hooks
import { usePanelSize } from "../../hooks/usePanelSize";

// Utils
import { DAY_CARD } from "../../utils";
import { SLIDES } from "../utils";

// Components
import Bar from "../../../../../../components-dev/skeleton/Bar";
import SkeletonRows from "../../../../../../components-dev/skeleton/SkeletonRows";
import SkeletonStatus from "../../../../../../components-dev/skeleton/SkeletonStatus";

interface GridSkeletonProps {
  /** How many of the reads are in. */
  step: number;
  steps: number;
}

/** The grid on its way: its slide tabs, how far the read is, then its rows as
 *  bars in the real columns' places. */
const GridSkeleton = ({ step, steps }: GridSkeletonProps) => {
  const { ref, narrow } = usePanelSize(1000);
  return (
    <div ref={ref} className={`h-full min-w-0 flex flex-col overflow-hidden ${DAY_CARD}`}>
      <div className="flex-shrink-0 flex items-center gap-0.5 h-[41px] px-2 border-b border-brand_navy/15 bg-fill_soft overflow-hidden">
        {SLIDES.map((s) => (
          <span
            key={s.pick}
            className="flex items-center gap-1.5 px-2.5 text-[11px] font-bold uppercase tracking-wide whitespace-nowrap"
          >
            {narrow ? s.brief : s.label}
            <span className="w-[22px]">
              <Bar />
            </span>
          </span>
        ))}
      </div>
      <div className="flex-shrink-0 flex items-center h-[29px] px-1.5 tabular-nums bg-fill_soft border-b border-line_hair">
        <SkeletonStatus
          label="Reading the last 14 days"
          progress={`Reading the last 14 days | ${step} of ${steps}`}
        />
      </div>
      <div className="flex-1 min-h-0 flex flex-col px-1">
        <SkeletonRows
          rows={14}
          cols={["64px", "36px", "36px", "40px", "32px", "40px", "60px"]}
          height={35}
        />
      </div>
    </div>
  );
};

export default GridSkeleton;
