// Hooks
import { useEventPerfCtx } from "../hooks";

// Components
import PhoneResultsSkeleton from "../../skeleton/PhoneResultsSkeleton";

/** The load in progress: the scope card and store cards as bars, with the step it is on. */
const EventLoading = () => {
  const { perf } = useEventPerfCtx();
  return (
    <PhoneResultsSkeleton
      label="Loading"
      progress={perf.loadingMessage || undefined}
      list="cards"
    />
  );
};

export default EventLoading;
