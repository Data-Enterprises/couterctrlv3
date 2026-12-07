// Components
import Bar from "../../../../../components-dev/skeleton/Bar";
import SkeletonRows from "../../../../../components-dev/skeleton/SkeletonRows";
import SkeletonStatus from "../../../../../components-dev/skeleton/SkeletonStatus";

/**
 * The item report on its way, over whichever screen asked for it: the header
 * card, the headline tiles and the days, as bars. Laid over the screen rather
 * than in place of it, so the entry screen keeps what was typed if the lookup
 * finds nothing.
 */
const LookupSkeleton = () => (
  <div
    aria-busy="true"
    className="absolute inset-0 z-10 flex flex-col gap-3 overflow-hidden bg-bkg p-3"
  >
    <SkeletonStatus label="Looking up item" />
    <section className="cc-card-phone flex flex-col gap-2 px-3.5 py-3">
      <Bar w="70%" h={16} />
      <Bar w="40%" h={11} />
    </section>
    <section className="cc-card-phone grid grid-cols-3 gap-3 px-3.5 py-3">
      {Array.from({ length: 3 }, (_, i) => (
        <div key={i} className="flex flex-col gap-2">
          <Bar w="60%" h={10} />
          <Bar w="80%" h={18} />
        </div>
      ))}
    </section>
    <section className="cc-card-phone">
      <SkeletonRows rows={6} figures={2} />
    </section>
  </div>
);

export default LookupSkeleton;
