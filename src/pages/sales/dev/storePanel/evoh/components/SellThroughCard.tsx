// Utils
import { itemCount, money, percent } from "../utils/format";

// Interfaces
import type { EvohBand, EvohPick, EvohTotals } from "../interfaces";

// Components
import SkeletonRows from "../../../../../../components-dev/skeleton/SkeletonRows";
import TopCard from "./TopCard";

interface SellThroughCardProps {
  /** Null while they are on their way. */
  totals: EvohTotals | null;
  bands: EvohBand[] | null;
  pick: EvohPick;
  onPick: (pick: EvohPick) => void;
}

/** The items by how much of what came in has sold. A band narrows the grid to
 *  its items; clicking it again shows them all. */
const SellThroughCard = ({ totals, bands, pick, onPick }: SellThroughCardProps) => (
  <TopCard
    title="Sell-through"
    helpAnchor="evoh-sell-through"
    aside={
      totals && (
        <span className="text-[13px] font-bold tabular-nums" title="Sold ÷ received">
          {percent(totals.sellThru, 1)}
        </span>
      )
    }
  >
    {bands ? (
      <div className="flex flex-col -mx-2">
        {bands.map((b) => {
          const on = b.pick === pick;
          return (
            <button
              key={b.pick}
              type="button"
              aria-pressed={on}
              onClick={() => onPick(on ? "all" : b.pick)}
              className={`rounded-md border px-2 py-px text-left transition-colors ${
                on
                  ? "bg-filter_active border-filter_active_border"
                  : "border-transparent hover:bg-fill_soft"
              }`}
            >
              <span className="flex items-baseline gap-2 text-[11px] leading-4">
                <span className="truncate font-semibold">{b.label}</span>
                <span className="flex-shrink-0 tabular-nums">{itemCount(b.items)}</span>
                <span
                  className={`ml-auto flex-shrink-0 font-semibold tabular-nums ${
                    b.value < 0 ? "text-severity_critical_text" : ""
                  }`}
                >
                  {money(b.value)}
                </span>
              </span>
              <span className="block h-1 rounded-sm bg-fill_track overflow-hidden">
                <span
                  className={`block h-full rounded-sm cc-bar-x ${b.bar}`}
                  style={{ width: `${b.width}%` }}
                />
              </span>
            </button>
          );
        })}
      </div>
    ) : (
      <SkeletonRows rows={5} figures={1} height={23} />
    )}
  </TopCard>
);

export default SellThroughCard;
