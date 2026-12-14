// Components
import Bar from "../../../../../components-dev/skeleton/Bar";
import SkeletonRows from "../../../../../components-dev/skeleton/SkeletonRows";
import SkeletonStatus from "../../../../../components-dev/skeleton/SkeletonStatus";

interface SplitSkeletonProps {
  /** What is loading, read out by screen readers. */
  label: string;
  /** The comparison's headline across the top, as the compare views open with. */
  headline?: boolean;
  /** The list's width, as the real one sets it. */
  listWidth: string;
  rows?: number;
  cols: string[];
  subline?: boolean;
  dot?: boolean;
  height?: number;
}

/**
 * A store panel tab on its way: its list beside its detail, as bars in the
 * places the real ones take.
 */
const SplitSkeleton = ({
  label,
  headline = false,
  listWidth,
  rows = 12,
  cols,
  subline,
  dot,
  height,
}: SplitSkeletonProps) => (
  <div className="h-full flex flex-col overflow-hidden" aria-busy="true">
    <SkeletonStatus label={label} />
    {headline && (
      <div className="flex-shrink-0 flex flex-col gap-2.5 px-4 py-3 border-b border-line_hair">
        <Bar w="45%" h={16} />
        <Bar h={44} />
      </div>
    )}
    <div className="flex-1 min-h-0 flex">
      <div
        className="flex-shrink-0 flex flex-col min-h-0 border-r border-line_hair"
        style={{ width: listWidth }}
      >
        <div className="flex-shrink-0 px-3 py-2 border-b border-line_hair">
          <Bar w="30%" h={10} />
        </div>
        <SkeletonRows
          rows={rows}
          cols={cols}
          subline={subline}
          dot={dot}
          height={height}
        />
      </div>
      <div className="flex-1 min-w-0 flex flex-col">
        <div className="grid grid-cols-3 divide-x divide-line_hair border-b border-line_hair bg-fill_soft flex-shrink-0">
          {Array.from({ length: 3 }, (_, i) => (
            <div key={i} className="flex flex-col items-center gap-1.5 px-4 pt-2.5 pb-2">
              <Bar w="60%" h={10} />
              <Bar w="45%" h={16} />
            </div>
          ))}
        </div>
        <SkeletonRows rows={6} figures={2} />
      </div>
    </div>
  </div>
);

export default SplitSkeleton;
