// Utils
import { valueFigures } from "../utils/cards";

// Interfaces
import type { EvohTotals } from "../interfaces";

// Components
import TopCard from "./TopCard";

interface ValueCardProps {
  /** Null while they are on their way. */
  totals: EvohTotals | null;
  short: boolean;
  onBreakdown: () => void;
}

/** The value on hand of the items in the grid, and what is left out of it. */
const ValueCard = ({ totals, short, onBreakdown }: ValueCardProps) => (
  <TopCard
    title="Est. value on hand"
    helpAnchor="evoh-value"
    short={short}
    onBreakdown={onBreakdown}
    figures={totals && valueFigures(totals, short)}
  />
);

export default ValueCard;
