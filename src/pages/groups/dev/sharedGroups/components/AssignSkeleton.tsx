// Components
import SkeletonRows from "../../../../../components-dev/skeleton/SkeletonRows";

interface AssignSkeletonProps {
  /** What is loading, read out by screen readers. */
  label: string;
}

/** An assign panel on its way: its two lists as rows of bars. */
const AssignSkeleton = ({ label }: AssignSkeletonProps) => (
  <div className="flex gap-3 flex-1 min-h-0">
    <SkeletonRows label={label} rows={8} figures={0} />
    <SkeletonRows rows={8} figures={0} />
  </div>
);

export default AssignSkeleton;
