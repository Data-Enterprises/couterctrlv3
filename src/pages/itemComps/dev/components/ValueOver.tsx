// Interfaces
import type { ReactNode } from "react";
import type { Moved } from "../interfaces";

// Components
import MovedText from "./MovedText";

interface ValueOverProps {
  change: Moved;
  /** The value. */
  children: ReactNode;
}

/** A value in a table over its change on the prior weeks. */
const ValueOver = ({ change, children }: ValueOverProps) => (
  <span className="flex flex-col items-end leading-tight whitespace-nowrap tabular-nums">
    <span className="font-semibold">{children}</span>
    {change && (
      <span className="text-[11.5px]">
        <MovedText change={change} />
      </span>
    )}
  </span>
);

export default ValueOver;
