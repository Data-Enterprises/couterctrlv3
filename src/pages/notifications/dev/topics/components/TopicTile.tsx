// Hooks
import { useState } from "react";
import { useNotificationsCtx } from "../../hooks";

// Redux
import { openSubscribers } from "../../../../../features/dev/devNotificationsSlice";

// Utils
import { canAdd } from "../../utils";

// Interfaces
import type { Tile } from "../../interfaces";

// Components
import TileSummary from "../../components/TileSummary";
import TileCounts from "../../components/TileCounts";
import SubscribedMark from "../../components/SubscribedMark";
import AddSubscriptionModal from "../../addSubscription/AddSubscriptionModal";
import { PlusIcon } from "@heroicons/react/20/solid";

interface TopicTileProps {
  tile: Tile;
}

/**
 * One tile: what it sends, how many get it, a check when the signed-in user
 * does, Subscribers (the list, on its own tab) and Add.
 */
const TopicTile = ({ tile }: TopicTileProps) => {
  const ctx = useNotificationsCtx();
  const [adding, setAdding] = useState(false);

  return (
    <article
      aria-label={tile.title}
      className="rounded-lg border border-line_field bg-custom-white flex flex-col min-w-0"
    >
      <div className="flex-1 px-3 pt-2.5 pb-2 flex items-start gap-2">
        <div className="flex-1 min-w-0">
          <TileSummary tile={tile} />
        </div>
        {tile.mine.length ? <SubscribedMark mine={tile.mine} withLabel /> : null}
      </div>

      <div className="px-3 py-2 border-t border-line_hair flex items-center gap-2 min-h-[38px]">
        <div className="flex-1 min-w-0">
          <TileCounts tile={tile} />
        </div>
        <button
          type="button"
          onClick={() => ctx.dispatch(openSubscribers(tile.key))}
          aria-label={`Subscribers to ${tile.title}`}
          className="cc-btn-outline text-[11.5px] text-content px-2.5 py-1 flex-shrink-0"
        >
          Subscribers
        </button>
        {canAdd(tile, ctx.developer) ? (
          <button
            type="button"
            onClick={() => setAdding(true)}
            aria-label={`Add to ${tile.title}`}
            className="cc-btn-outline text-[11.5px] text-content px-2.5 py-1 flex items-center gap-1 flex-shrink-0"
          >
            <PlusIcon className="w-3.5 h-3.5" />
            Add
          </button>
        ) : null}
      </div>

      {adding ? (
        <AddSubscriptionModal tile={tile} onClose={() => setAdding(false)} />
      ) : null}
    </article>
  );
};

export default TopicTile;
