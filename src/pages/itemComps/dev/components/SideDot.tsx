// Utils
import { SIDE_FILL } from "../../../../components-dev/compare/utils";

// Interfaces
import type { Side } from "../../../../components-dev/compare/interfaces";

interface SideDotProps {
  side: Side;
  /** The smaller one, beside a caption. */
  small?: boolean;
}

/** A list's colour as a dot: A navy, B blue. */
const SideDot = ({ side, small = false }: SideDotProps) => (
  <span
    className={`flex-shrink-0 rounded-full ${small ? "w-2 h-2" : "w-2.5 h-2.5"} ${SIDE_FILL[side]}`}
  />
);

export default SideDot;
