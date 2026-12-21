// Interfaces
import type { EvohLine } from "../interfaces";

interface RailLineProps {
  line: EvohLine;
}

/** A label and its figure on one line; a sum's last line is bold. */
const RailLine = ({ line: { label, value, total, red } }: RailLineProps) => (
  <div
    className={`flex items-baseline justify-between gap-2 py-[5px] border-b border-line_hair text-[13px] ${
      total ? "font-bold" : ""
    }`}
  >
    <span className="min-w-0 truncate">{label}</span>
    <span
      className={`flex-shrink-0 tabular-nums ${total ? "" : "font-semibold"} ${
        red ? "text-severity_critical_text" : ""
      }`}
    >
      {value}
    </span>
  </div>
);

export default RailLine;
