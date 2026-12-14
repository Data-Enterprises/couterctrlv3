// Hooks
import { useEventPerfCtx } from "../hooks";

// Components
import PhoneCardSkeleton from "../../skeleton/PhoneCardSkeleton";
import SkeletonStatus from "../../skeleton/SkeletonStatus";

/** The load in progress: the scope card and store cards as bars, with the step it is on. */
const EventLoading = () => {
  const { perf } = useEventPerfCtx();
  return (
    <div className="flex h-[calc(100dvh-3rem)] flex-col overflow-hidden bg-bkg">
      <div className="flex flex-col gap-3 p-3">
        <SkeletonStatus label="Loading" progress={perf.loadingMessage || undefined} />
        <PhoneCardSkeleton hero />
        {Array.from({ length: 4 }, (_, i) => (
          <PhoneCardSkeleton key={i} />
        ))}
      </div>
    </div>
  );
};

export default EventLoading;
