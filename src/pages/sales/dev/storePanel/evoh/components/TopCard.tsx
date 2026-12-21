// Interfaces
import type { EvohCardFigures } from "../interfaces";

// Components
import CardButton from "../../components/CardButton";
import StatCard from "../../components/StatCard";
import StatSkeleton from "../../components/StatSkeleton";

interface TopCardProps {
  title: string;
  helpAnchor: string;
  short: boolean;
  /** Null while they are on their way. */
  figures: EvohCardFigures | null;
  onBreakdown: () => void;
}

/** One of the three cards above the grid, the shape Summary's cards are, with
 *  its breakdown a click away. */
const TopCard = ({ title, helpAnchor, short, figures, onBreakdown }: TopCardProps) => (
  <div data-help={helpAnchor} className="min-w-0">
    {figures ? (
      <StatCard
        title={title}
        short={short}
        action={<CardButton label="View breakdown" onClick={onBreakdown} />}
        {...figures}
      />
    ) : (
      <StatSkeleton title={title} rows={3} short={short} button />
    )}
  </div>
);

export default TopCard;
