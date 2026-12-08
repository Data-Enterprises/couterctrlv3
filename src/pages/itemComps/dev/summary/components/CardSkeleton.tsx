// Utils
import { SIDES } from "../../utils";
import { LINE_COLS } from "../utils";

// Interfaces
import type { ReactNode } from "react";

// Components
import Bar from "../../../../../components-dev/skeleton/Bar";
import SkeletonStatus from "../../../../../components-dev/skeleton/SkeletonStatus";

interface CardSkeletonProps {
  /** What is loading, read out by screen readers. */
  label: string;
  /** How far the load is, in place of the last bars. */
  progress?: ReactNode;
}

/** A card's figures on their way, a bar where each will be. */
const CardSkeleton = ({ label, progress }: CardSkeletonProps) => (
  <div aria-busy="true">
    <SkeletonStatus label={label} />
    <div className="grid grid-cols-2 gap-2 mt-2.5 pb-[21px] border-b border-brand_line">
      {SIDES.map((s) => (
        <div key={s} className="flex flex-col gap-2">
          <Bar w="50%" h={10} />
          <Bar w="76%" h={22} />
        </div>
      ))}
    </div>
    {["58%", "66%"].map((w) => (
      <div
        key={w}
        className={`${LINE_COLS} py-[9px] border-b border-line_hair`}
      >
        <Bar w={w} h={10} />
        <Bar h={10} />
        <Bar h={10} />
      </div>
    ))}
    {progress ?? (
      <div className="flex flex-col gap-3 pt-2.5 pb-1.5">
        <Bar w="34%" h={10} />
        <Bar w="88%" h={10} />
        <Bar w="80%" h={10} />
      </div>
    )}
  </div>
);

export default CardSkeleton;
