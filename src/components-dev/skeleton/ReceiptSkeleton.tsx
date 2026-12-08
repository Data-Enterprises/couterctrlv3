// Utils
import { SKETCH_LINE_W } from "./utils";

// Components
import Bar from "./Bar";
import SkeletonStatus from "./SkeletonStatus";

interface ReceiptSkeletonProps {
  /** What is loading, read out by screen readers. */
  label: string;
  lines?: number;
}

/**
 * A receipt, transaction or invoice on its way, laid out as the shared
 * Transaction view is: a header, the column strip, then its lines as bars.
 */
const ReceiptSkeleton = ({ label, lines = 8 }: ReceiptSkeletonProps) => (
  <div className="flex flex-col flex-1 min-h-0" aria-busy="true">
    <SkeletonStatus label={label} />
    <div className="flex-shrink-0 flex items-start justify-between gap-2 px-4 py-2.5 border-b border-line_hair">
      <div className="flex flex-col gap-1.5 w-1/2">
        <Bar w="70%" h={13} />
        <Bar w="45%" h={10} />
      </div>
      <div className="flex gap-1.5">
        <Bar w="24px" h={24} />
        <Bar w="24px" h={24} />
      </div>
    </div>
    <div className="flex-shrink-0 px-4 py-2 bg-fill_muted border-b border-line_hair">
      <Bar h={9} />
    </div>
    <div className="flex-1 min-h-0 overflow-hidden px-4 pt-3">
      {Array.from({ length: lines }, (_, i) => (
        <div
          key={i}
          className="grid grid-cols-[minmax(0,1fr)_40px_56px] gap-2 py-2 items-center border-b border-b-brand_navy/15"
        >
          <Bar w={SKETCH_LINE_W[i % SKETCH_LINE_W.length]} h={10} />
          <Bar w="24px" h={10} />
          <Bar w="48px" h={10} />
        </div>
      ))}
    </div>
  </div>
);

export default ReceiptSkeleton;
