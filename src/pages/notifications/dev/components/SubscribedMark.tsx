// Utils
import { mineTitle } from "../utils";

// Components
import { CheckCircleIcon } from "@heroicons/react/16/solid";

interface SubscribedMarkProps {
  /** Where the signed-in user gets it. */
  mine: string[];
  /** The word beside the check; the topic list has room for the check alone. */
  withLabel?: boolean;
}

/** The green check on a topic the signed-in user gets, saying where on hover. */
const SubscribedMark = ({ mine, withLabel = false }: SubscribedMarkProps) => (
  <span
    title={mineTitle(mine)}
    role={withLabel ? undefined : "img"}
    aria-label={withLabel ? undefined : "Subscribed"}
    className={`inline-flex items-center gap-1 flex-shrink-0 ${
      withLabel
        ? "cc-tag text-[10.5px] bg-brand_green_tint text-brand_green_darker"
        : "text-brand_green_dark"
    }`}
  >
    <CheckCircleIcon className="w-3.5 h-3.5" />
    {withLabel ? "Subscribed" : null}
  </span>
);

export default SubscribedMark;
