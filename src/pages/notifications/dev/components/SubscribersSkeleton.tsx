// Utils
import { SUBSCRIBER_SKETCH_COLS } from "../utils";

// Components
import Bar from "../../../../components-dev/skeleton/Bar";
import SkeletonRows from "../../../../components-dev/skeleton/SkeletonRows";
import SkeletonStatus from "../../../../components-dev/skeleton/SkeletonStatus";

/** The Subscribers tab on its way: the topic list beside a topic's heading and its table, in bars. */
const SubscribersSkeleton = () => (
  <div className="flex-1 min-h-0 flex" aria-busy="true">
    <SkeletonStatus label="Loading notifications" />
    <div className="w-72 border-r border-line_hair flex-shrink-0 flex flex-col min-h-0 bg-fill_soft">
      <div className="px-3 pt-3 pb-1.5">
        <Bar w="40%" h={10} />
      </div>
      <SkeletonRows rows={8} cols={["24px"]} subline />
    </div>
    <div className="flex-1 min-w-0 flex flex-col">
      <div className="px-4 py-3 border-b border-line_hair flex items-start gap-4 flex-shrink-0">
        <span className="flex-1 min-w-0 flex flex-col gap-1.5">
          <Bar w="35%" h={14} />
          <Bar w="55%" h={10} />
        </span>
        <Bar w="120px" h={28} />
      </div>
      <SkeletonRows rows={6} cols={SUBSCRIBER_SKETCH_COLS} subline />
    </div>
  </div>
);

export default SubscribersSkeleton;
