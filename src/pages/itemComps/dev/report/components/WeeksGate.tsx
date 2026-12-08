// Hooks
import type { ReactNode } from "react";
import { useReport, useWeekLoad } from "../../hooks/report";

// Components
import EmptyPrompt from "../../../../../components-dev/EmptyPrompt";
import SkeletonRows from "../../../../../components-dev/skeleton/SkeletonRows";

interface WeeksGateProps {
  /** The tab draws its own skeletons while the weeks load. */
  ownSkeleton?: boolean;
  children: ReactNode;
}

/** Holds back a tab that reads item sales until every one of the report's own weeks is in. */
const WeeksGate = ({ ownSkeleton = false, children }: WeeksGateProps) => {
  const { state } = useWeekLoad();
  const { items } = useReport();

  if (state.now === "loading" && !ownSkeleton)
    return <SkeletonRows label="Loading the weeks" rows={10} figures={3} />;
  if (state.now === "failed")
    return (
      <div className="flex-1 min-h-0 p-4">
        <EmptyPrompt
          title="No totals yet"
          description="Retry the weeks that didn't load"
        />
      </div>
    );
  if (!items.length && state.now === "in" && state.prior === "in")
    return (
      <div className="flex-1 min-h-0 p-4">
        <EmptyPrompt
          title="No sales"
          description="Neither list sold here in these weeks or the weeks before"
        />
      </div>
    );
  return <>{children}</>;
};

export default WeeksGate;
