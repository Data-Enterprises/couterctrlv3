// Utils
import { averageFigures } from "../utils/cards";

// Interfaces
import type { EvohTotals } from "../interfaces";

// Components
import TopCard from "./TopCard";

interface AveragesCardProps {
  /** Null while they are on their way. */
  totals: EvohTotals | null;
  short: boolean;
  onBreakdown: () => void;
}

/** The averages over what is on hand, a unit beside a pound. */
const AveragesCard = ({ totals, short, onBreakdown }: AveragesCardProps) => (
  <TopCard
    title="Averages"
    helpAnchor="evoh-averages"
    short={short}
    onBreakdown={onBreakdown}
    figures={totals && averageFigures(totals)}
  />
);

export default AveragesCard;
