// Interfaces
import type { EvohCardFigures } from "../interfaces";

// Components
import StatCard from "../../components/StatCard";
import StatSkeleton from "../../components/StatSkeleton";

interface TopCardProps {
  title: string;
  helpAnchor: string;
  short: boolean;
  /** Null while they are on their way. */
  figures: EvohCardFigures | null;
}

/** One of the three cards above the grid, the shape Summary's cards are. */
const TopCard = ({ title, helpAnchor, short, figures }: TopCardProps) => (
  <div data-help={helpAnchor} className="min-w-0">
    {figures ? (
      <StatCard title={title} short={short} {...figures} />
    ) : (
      <StatSkeleton title={title} rows={3} short={short} />
    )}
  </div>
);

export default TopCard;
