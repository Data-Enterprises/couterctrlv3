// Utils
import { SIDES } from "../../utils";

// Components
import Bar from "../../../../../components-dev/skeleton/Bar";
import SkeletonStatus from "../../../../../components-dev/skeleton/SkeletonStatus";

interface CardSkeletonProps {
  /** What is loading, read out by screen readers. */
  label: string;
}

/** A card's two blocks on their way, a bar where each figure will be. */
const CardSkeleton = ({ label }: CardSkeletonProps) => (
  <div aria-busy="true">
    <SkeletonStatus label={label} />
    {SIDES.map((s) => (
      <div
        key={s}
        className="h-[101px] pt-[7px] pb-2 border-t border-brand_line first-of-type:border-t-0 flex flex-col justify-around"
      >
        <Bar w="24%" h={10} />
        <Bar w="46%" h={22} />
        <Bar w="72%" h={10} />
        <Bar w="84%" h={10} />
      </div>
    ))}
  </div>
);

export default CardSkeleton;
