// Utils
import { TILE_CARD, TILE_SKETCH } from "../utils";
import { SKETCH_LINE_W, SKETCH_NAME_W } from "../../../../components-dev/skeleton/utils";

// Components
import Bar from "../../../../components-dev/skeleton/Bar";

interface TileSkeletonProps {
  /** Its place in the grid, which picks its bar widths. */
  index: number;
}

/** One topic tile on its way: its title and description, then its counts and two buttons. */
const TileSkeleton = ({ index }: TileSkeletonProps) => (
  <div className={`${TILE_CARD} flex flex-col min-w-0`}>
    <div className="flex-1 px-3 pt-2.5 pb-2 flex flex-col gap-1.5">
      <Bar w={SKETCH_NAME_W[index % SKETCH_NAME_W.length]} h={13} />
      <Bar w={SKETCH_LINE_W[index % SKETCH_LINE_W.length]} h={10} />
    </div>
    <div className="px-3 py-2 border-t border-brand_line flex items-center gap-2 min-h-[38px]">
      <span className="flex-1 min-w-0">
        <Bar w={TILE_SKETCH.counts} h={10} />
      </span>
      {TILE_SKETCH.buttons.map((w) => (
        <Bar key={w} w={w} h={24} />
      ))}
    </div>
  </div>
);

export default TileSkeleton;
