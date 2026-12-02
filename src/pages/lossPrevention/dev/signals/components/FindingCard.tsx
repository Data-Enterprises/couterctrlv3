// Utils
import { findingHeadline } from "../../utils/signals";
import { findingSentence } from "../utils";

// Interfaces
import type { BreakdownTile as Tile } from "../../interfaces";

// Components
import BreakdownTile from "./BreakdownTile";

interface FindingCardProps {
  tiles: Tile[];
  /** Opens the Transactions tab filtered to this one; no button without it. */
  onSeeTransactions?: () => void;
  /** Opens this one's investigation; no button without it. */
  onInvestigate?: () => void;
}

/** The finding: a headline and one sentence on what stands out, the way to its transactions and its investigation, then the three checks under it. */
const FindingCard = ({ tiles, onSeeTransactions, onInvestigate }: FindingCardProps) => {
  const headline = findingHeadline(tiles);
  const flagged = tiles.some((t) => t.fails);
  return (
    <div className="px-3.5 py-3 flex flex-col gap-2.5 flex-shrink-0 border-b border-brand_navy/15">
      <div className="rounded-md bg-bkg px-3 py-2.5 flex items-center gap-3">
        <div className="flex-1 min-w-0">
          <div className={`text-[14px] font-bold ${flagged ? "text-delta_negative_text" : "text-delta_positive_text"}`}>{headline}</div>
          <div className="text-[12.5px] text-content leading-snug">{findingSentence(tiles)}</div>
        </div>
        {onSeeTransactions && (
          <button onClick={onSeeTransactions} className="cc-btn-outline bg-custom-white text-[12px] px-3 py-1.5 flex-shrink-0">
            See these transactions &rsaquo;
          </button>
        )}
        {onInvestigate && (
          <button onClick={onInvestigate} className="cc-btn-primary text-[12px] font-bold px-3 py-1.5 flex-shrink-0 whitespace-nowrap">
            Investigate
          </button>
        )}
      </div>
      <div className="grid grid-cols-3 gap-2.5">
        {tiles.map((t) => (
          <BreakdownTile key={t.id} tile={t} />
        ))}
      </div>
    </div>
  );
};

export default FindingCard;
