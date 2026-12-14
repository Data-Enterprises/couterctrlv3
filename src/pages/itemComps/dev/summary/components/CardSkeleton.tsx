// Utils
import { SIDES } from "../../utils";
import { CARD_CAPTION, SIDE_CELL } from "../utils";

// Components
import Bar from "../../../../../components-dev/skeleton/Bar";
import SkeletonStatus from "../../../../../components-dev/skeleton/SkeletonStatus";

interface CardSkeletonProps {
  /** What is loading, read out by screen readers. */
  label: string;
}

/** A card's two columns on their way, a bar where each figure will be. */
const CardSkeleton = ({ label }: CardSkeletonProps) => (
  <div aria-busy="true" className="grid grid-cols-2 pt-1 pb-2">
    <SkeletonStatus label={label} />
    {SIDES.map((s) => (
      <div key={s} className={`flex flex-col gap-2 ${SIDE_CELL[s]}`}>
        <Bar w="45%" h={10} />
        <Bar w="75%" h={24} />
        <Bar w="85%" h={14} />
      </div>
    ))}
    <p className={CARD_CAPTION}>
      <Bar w="35%" h={10} />
    </p>
    {SIDES.map((s) => (
      <div key={s} className={`py-1 ${SIDE_CELL[s]}`}>
        <Bar w="55%" h={12} />
      </div>
    ))}
    <p className={CARD_CAPTION}>
      <Bar w="30%" h={10} />
    </p>
    {SIDES.map((s) => (
      <div key={s} className={`flex flex-col gap-2 py-1 ${SIDE_CELL[s]}`}>
        <Bar w="85%" h={10} />
        <Bar w="40%" h={10} />
      </div>
    ))}
  </div>
);

export default CardSkeleton;
