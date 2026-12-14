// Utils
import { FIGURE_W, SKETCH_NAME_W, SKETCH_SUB_W } from "./utils";

// Components
import Bar from "./Bar";
import SkeletonStatus from "./SkeletonStatus";

interface SkeletonRowsProps {
  /** What is loading, read out by screen readers. Leave out when an outer
   *  skeleton already says it. */
  label?: string;
  progress?: string;
  rows?: number;
  /** Figure columns at the right of each row. */
  figures?: number;
  /** A severity dot before the name, as a graded list has. */
  dot?: boolean;
  /** Each figure column's width, left to right, matching the real list's
   *  columns. Takes the place of `figures`. */
  cols?: string[];
  /** A smaller line under the name, as a row with a detail line has. */
  subline?: boolean;
  /** The real row's height in pixels, so nothing moves when the rows land. */
  height?: number;
}

/**
 * A list or table body on its way: rows of bars in a list row's rhythm, a
 * name and then its figures. Fills the place the list will take.
 */
const SkeletonRows = ({
  label,
  progress,
  rows = 8,
  figures = 3,
  dot = false,
  cols,
  subline = false,
  height,
}: SkeletonRowsProps) => (
  <div className="flex-1 min-h-0 overflow-hidden" aria-busy="true">
    {label && <SkeletonStatus label={label} progress={progress} />}
    {Array.from({ length: rows }, (_, i) => (
      <div
        key={i}
        className="flex items-center gap-2.5 px-3 py-3 border-b border-brand_navy/15"
        style={height ? { height } : undefined}
      >
        {dot && <Bar w="10px" h={10} />}
        <span className="flex-1 min-w-0 flex flex-col gap-1.5">
          <Bar w={SKETCH_NAME_W[i % SKETCH_NAME_W.length]} />
          {subline && <Bar w={SKETCH_SUB_W[i % SKETCH_SUB_W.length]} h={9} />}
        </span>
        {(cols ?? Array.from({ length: figures }, () => FIGURE_W)).map((w, j) => (
          <Bar key={j} w={w} />
        ))}
      </div>
    ))}
  </div>
);

export default SkeletonRows;
