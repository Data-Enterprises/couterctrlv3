// Utils
import { WEEKS } from "../utils/weeks";

interface StoppedHeadProps {
  /** How many rows are under it. */
  count: number;
  /** What they did only in the prior weeks: "On deal", "Sold". */
  did: string;
}

/** The heading over a list's stopped rows, as Movement's Stopped step: in the prior 4 weeks and not the last 4. */
const StoppedHead = ({ count, did }: StoppedHeadProps) => (
  <div
    className="flex justify-between gap-2 px-3 py-1.5 border-b border-line_hair bg-fill_soft cc-caps text-[11px]"
    title={`${did} in the prior ${WEEKS} weeks, not the last ${WEEKS}`}
  >
    <span>Stopped</span>
    <span>{count}</span>
  </div>
);

export default StoppedHead;
