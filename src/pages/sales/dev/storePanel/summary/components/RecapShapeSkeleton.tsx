// Utils
import { HEADROOM_PX } from "../utils";
import { DAY_CARD } from "../utils/recapGrid";
import { SKETCH_FACT_W, SKETCH_HOURS } from "../utils/recapSkeleton";

// Components
import Bar from "../../../../../../components-dev/skeleton/Bar";

interface RecapShapeSkeletonProps {
  narrow: boolean;
  short: boolean;
}

/**
 * The Hourly card while the store's hours are being read: its title, bars
 * where the four hour facts go, and a sketch of a trading day where the chart
 * will draw. Facts on the left, or across the top on a narrow panel, as on
 * the card.
 */
const RecapShapeSkeleton = ({ narrow, short }: RecapShapeSkeletonProps) => (
  <section
    aria-label="Hourly"
    aria-busy="true"
    className={`${DAY_CARD} h-full min-w-0 flex ${narrow ? "flex-col" : "flex-row"}`}
  >
    <aside
      className={
        narrow
          ? "flex-none mx-3.5 pt-3 pb-2 border-b-2 border-brand_navy/85"
          : "flex-none w-[250px] my-3.5 px-[18px] border-r-2 border-brand_navy/85 flex flex-col"
      }
    >
      <h4 className="mb-0.5 text-[14px] font-semibold text-content">Hourly</h4>
      <div
        className={
          narrow
            ? "grid grid-cols-2 gap-x-5"
            : `flex-1 flex flex-col ${short ? "justify-start" : "justify-between"}`
        }
      >
        {SKETCH_FACT_W.map((w, i) => (
          <div
            key={w}
            className={`flex flex-col gap-2.5 py-[5px] ${i === 0 ? "" : "border-t border-brand_line"}`}
          >
            <Bar w={w} h={12} />
            <Bar w="40%" h={18} />
          </div>
        ))}
      </div>
    </aside>
    <div
      className={`flex-1 min-w-0 flex flex-col pl-2.5 pr-[18px] ${short ? "py-2.5" : "pt-3.5 pb-3"}`}
    >
      <div
        className={`relative flex-1 ${short ? "min-h-[110px]" : "min-h-[140px]"} ml-12 border-b border-line_hair`}
      >
        <div
          className="absolute inset-x-0 bottom-0 flex items-end gap-[7px]"
          style={{ top: HEADROOM_PX }}
        >
          {SKETCH_HOURS.map((h, i) => (
            <span key={i} className="flex-1 min-w-0 h-full flex items-end">
              <Bar h={h} />
            </span>
          ))}
        </div>
      </div>
    </div>
  </section>
);

export default RecapShapeSkeleton;
