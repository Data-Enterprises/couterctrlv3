// Hooks
import { useNotificationsCtx } from "../hooks";

// Utils
import { BLOCK_HEAD, BLOCK_TITLE, TILE_GRID, TILE_SKETCH } from "../utils";

// Interfaces
import type { Audience } from "../../../../interfaces/notifications";

// Components
import Bar from "../../../../components-dev/skeleton/Bar";
import SkeletonStatus from "../../../../components-dev/skeleton/SkeletonStatus";
import TileSkeleton from "./TileSkeleton";

/** The Topics tab on its way: each block's real heading over a grid of tiles in bars. */
const TopicsSkeleton = () => {
  const ctx = useNotificationsCtx();
  const blocks: Audience[] = ctx.developer ? ["customer", "developer"] : ["customer"];

  return (
    <div className="cc-scroll p-4 flex flex-col gap-4" aria-busy="true">
      <SkeletonStatus label="Loading notifications" />
      {blocks.map((audience) => (
        <section key={audience} className="rounded-xl border border-line_field flex-shrink-0">
          <div
            className={`flex items-center gap-3 px-4 py-2.5 border-b border-line_hair rounded-t-xl ${BLOCK_HEAD[audience]}`}
          >
            <h2 className="text-[13px] font-semibold text-content">{BLOCK_TITLE[audience]}</h2>
            <Bar w={TILE_SKETCH.summary} h={10} />
          </div>
          <div className="p-3">
            <div className="cc-caps text-[10.5px] mb-1.5">Topics</div>
            <div className={TILE_GRID}>
              {Array.from({ length: TILE_SKETCH.tiles }, (_, i) => (
                <TileSkeleton key={i} index={i} />
              ))}
            </div>
          </div>
        </section>
      ))}
    </div>
  );
};

export default TopicsSkeleton;
