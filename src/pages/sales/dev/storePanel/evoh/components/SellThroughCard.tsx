// Utils
import { sellThroughFigures } from "../utils/cards";

// Interfaces
import type { EvohTotals } from "../interfaces";

// Components
import TopCard from "./TopCard";

interface SellThroughCardProps {
  /** Null while they are on their way. */
  totals: EvohTotals | null;
  short: boolean;
}

/** How much of what came in has sold, over the items with a receiver. */
const SellThroughCard = ({ totals, short }: SellThroughCardProps) => (
  <TopCard
    title="Sell-through"
    helpAnchor="evoh-sell-through"
    short={short}
    figures={totals && sellThroughFigures(totals)}
  />
);

export default SellThroughCard;
