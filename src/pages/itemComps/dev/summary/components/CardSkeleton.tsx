// Utils
import { SIDES } from "../../utils";

// Interfaces
import type { ReactNode } from "react";

// Components
import Bar from "../../../../../components-dev/skeleton/Bar";
import SkeletonStatus from "../../../../../components-dev/skeleton/SkeletonStatus";

interface CardSkeletonProps {
  /** What is loading, read out by screen readers. */
  label: string;
  /** How far the load is, in place of the second list. */
  progress?: ReactNode;
}

/** A card's two blocks on their way, a bar where each figure will be. */
const CardSkeleton = ({ label, progress }: CardSkeletonProps) => (
  <div aria-busy="true">
    <SkeletonStatus label={label} />
    {SIDES.map((s) => (
      <div
        key={s}
        className="h-[101px] pt-[7px] pb-2 border-t border-brand_line first-of-type:border-t-0"
      >
        {s === "B" && progress ? (
          progress
        ) : (
          <div className="h-full flex flex-col justify-around">
            <Bar w="24%" h={10} />
            <Bar w="46%" h={22} />
            <Bar w="72%" h={10} />
            <Bar w="84%" h={10} />
          </div>
        )}
      </div>
    ))}
  </div>
);

export default CardSkeleton;
