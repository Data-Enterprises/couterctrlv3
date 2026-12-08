// Utils
import { SIDES } from "../../utils";
import { rangeLabel } from "../../utils/weeks";

// Interfaces
import type { WeekSums } from "../../interfaces";

// Components
import Bar from "../../../../../components-dev/skeleton/Bar";

interface HalfSkeletonProps {
  label: string;
  weeks: WeekSums[];
}

/** One period's weeks on their way: grey columns over the dates they will be for. */
const HalfSkeleton = ({ label, weeks }: HalfSkeletonProps) => (
  <div
    aria-busy="true"
    className="flex-1 min-w-0 flex flex-col text-center tabular-nums"
  >
    <div className="flex-1 min-h-0 grid grid-cols-4">
      {weeks.map((w) => (
        <div key={w.days.end} className="flex flex-col">
          <div className="flex-1 flex items-end justify-center gap-1 border-b border-line_strong">
            {SIDES.map((s) => (
              <span key={s} className="w-[40%] max-w-[44px] h-[60%]">
                <Bar h="100%" />
              </span>
            ))}
          </div>
          <p className="pt-1">{rangeLabel(w.days).slice(0, 5)}</p>
        </div>
      ))}
    </div>
    <p className="pt-0.5 cc-caps">{label}</p>
  </div>
);

export default HalfSkeleton;
