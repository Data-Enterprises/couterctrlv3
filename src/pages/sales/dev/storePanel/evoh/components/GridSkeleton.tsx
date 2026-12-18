// Hooks
import { usePanelSize } from "../../hooks/usePanelSize";

// Utils
import { DAY_CARD } from "../../utils";
import { SLIDES } from "../utils";

// Components
import Bar from "../../../../../../components-dev/skeleton/Bar";
import SkeletonRows from "../../../../../../components-dev/skeleton/SkeletonRows";

/** The grid on its way: its slide tabs and filters, then its rows as bars in
 *  the real columns' places. */
const GridSkeleton = () => {
  const { ref, narrow } = usePanelSize(760);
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
      <div className="flex-shrink-0 flex items-center gap-2 px-4 pt-3 pb-3.5">
        <Bar w="200px" h={24} />
        <Bar w="170px" h={24} />
      </div>
      <div className="flex-1 min-h-0 flex flex-col px-3">
        <SkeletonRows
          rows={14}
          cols={["64px", "36px", "36px", "40px", "32px", "40px", "60px"]}
          subline
          height={43}
        />
      </div>
    </div>
  );
};

export default GridSkeleton;
