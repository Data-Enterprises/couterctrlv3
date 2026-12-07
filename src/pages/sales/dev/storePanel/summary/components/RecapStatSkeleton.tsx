// Utils
import { statCard } from "../utils/recapGrid";
import { SKETCH_LABEL_W } from "../utils/recapSkeleton";

// Interfaces
import type { ReactNode } from "react";

// Components
import Bar from "../../../../../../components-dev/skeleton/Bar";

interface RecapStatSkeletonProps {
  title: string;
  /** How many lines to draw under the headline. */
  rows: number;
  short: boolean;
  /** Goes under the lines, as on the card (Money's price mix). */
  children?: ReactNode;
}

/**
 * A stat card whose figures are still being read: its title, then bars where
 * the headline and its lines will go, in the card's own box.
 */
const RecapStatSkeleton = ({
  title,
  rows,
  short,
  children,
}: RecapStatSkeletonProps) => (
  <section aria-label={title} aria-busy="true" className={statCard(short)}>
    <h4 className="text-[14px] font-semibold text-content">{title}</h4>
    <div
      className={`flex items-center gap-x-2 ${short ? "mt-1 h-7" : "mt-1.5 h-8"}`}
    >
      <Bar w="36%" h={short ? 18 : 22} />
      <Bar w="30%" h={12} />
    </div>
    <div className={`${short ? "mt-1.5" : "mt-2.5"} border-t border-brand_line`}>
      {Array.from({ length: rows }, (_, i) => (
        <div
          key={i}
          className={`flex items-center justify-between gap-2.5 border-b border-line_hair ${
            short ? "h-[30px]" : "h-9"
          }`}
        >
          <Bar w={SKETCH_LABEL_W[i % SKETCH_LABEL_W.length]} h={12} />
          <Bar w="18%" h={12} />
        </div>
      ))}
    </div>
    {children}
  </section>
);

export default RecapStatSkeleton;
