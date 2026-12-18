// Utils
import { PHONE_ROW_SKELETON } from "./utils";

// Components
import PhoneCardSkeleton from "./PhoneCardSkeleton";
import SkeletonRows from "./SkeletonRows";
import SkeletonStatus from "./SkeletonStatus";

interface PhoneResultsSkeletonProps {
  /** What is loading, read out by screen readers. */
  label: string;
  /** The step the load is on, shown when there is one. */
  progress?: string;
  /** What sits under the scope card: store cards, or a card of list rows. */
  list: "cards" | "rows";
}

/**
 * A phone Performance page's results on their way, in place of the search
 * card: the scope card with its big figure, then the stores or the list.
 */
const PhoneResultsSkeleton = ({ label, progress, list }: PhoneResultsSkeletonProps) => (
  <div className="flex h-[calc(100dvh-3rem)] flex-col overflow-hidden bg-bkg">
    <div className="flex flex-col gap-3 p-3">
      <SkeletonStatus label={label} progress={progress} />
      <PhoneCardSkeleton hero />
      {list === "cards" ? (
        Array.from({ length: 4 }, (_, i) => <PhoneCardSkeleton key={i} />)
      ) : (
        <section className="cc-card-phone overflow-hidden">
          <SkeletonRows rows={6} {...PHONE_ROW_SKELETON} />
        </section>
      )}
    </div>
  </div>
);

export default PhoneResultsSkeleton;
