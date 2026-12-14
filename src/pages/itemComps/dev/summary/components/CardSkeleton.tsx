// Utils
import { SIDES } from "../../utils";
import { LINE_COLS } from "../utils";

// Components
import Bar from "../../../../../components-dev/skeleton/Bar";
import SkeletonStatus from "../../../../../components-dev/skeleton/SkeletonStatus";

interface CardSkeletonProps {
  /** What is loading, read out by screen readers. */
  label: string;
}

/** A card's figures on their way, a bar where each will be. */
const CardSkeleton = ({ label }: CardSkeletonProps) => (
  <div aria-busy="true">
    <SkeletonStatus label={label} />
    <div className="grid grid-cols-2 gap-2 mt-2 pb-2 border-b border-brand_line">
      {SIDES.map((s) => (
        <div key={s} className="flex flex-col gap-2">
          <Bar w="50%" h={10} />
          <Bar w="76%" h={20} />
        </div>
      ))}
    </div>
    {["44%", "58%", "52%", "66%"].map((w) => (
      <div
        key={w}
        className={`${LINE_COLS} py-[8px] border-b border-line_hair`}
      >
        <Bar w={w} h={10} />
        <Bar h={10} />
        <Bar h={10} />
      </div>
    ))}
    <div className="flex flex-col gap-3 pt-2.5 pb-1.5">
      <Bar w="34%" h={10} />
      <Bar w="88%" h={10} />
      <Bar w="80%" h={10} />
    </div>
  </div>
);

export default CardSkeleton;
