// Utils
import { SKETCH_WEEKS } from "../utils";

// Components
import Bar from "../../../../../components-dev/skeleton/Bar";

/** Movement's weeks on their way, as grey columns. */
const WeeksSkeleton = () => (
  <div
    aria-busy="true"
    className="flex-1 grid grid-cols-8 mb-9 border-b border-line_strong"
  >
    {SKETCH_WEEKS.map((h) => (
      <span key={h} className="flex items-end justify-center gap-1">
        <Bar w="36%" h={`${h}%`} />
        <Bar w="36%" h={`${h - 8}%`} />
      </span>
    ))}
  </div>
);

export default WeeksSkeleton;
