// Hooks
import { useState } from "react";
import { useNotificationsCtx, useSubscriptionWrites } from "../../hooks";

// Utils
import { canAdd } from "../../utils";
import { removeMessage } from "../utils";

// Interfaces
import type { Subscription } from "../../../../../interfaces/notifications";
import type { Tile } from "../../interfaces";

// Components
import ConfirmModal from "../../../../../components-dev/ConfirmModal";
import TileSummary from "../../components/TileSummary";
import TileCounts from "../../components/TileCounts";
import SubscribedMark from "../../components/SubscribedMark";
import AddSubscriptionModal from "../../addSubscription/AddSubscriptionModal";
import SubscribersTable from "./SubscribersTable";
import { PlusIcon } from "@heroicons/react/20/solid";

interface SubscriberPaneProps {
  tile: Tile;
}

/** One topic's subscribers: what it sends, Add subscriber, and each one turned on or off or removed. */
const SubscriberPane = ({ tile }: SubscriberPaneProps) => {
  const ctx = useNotificationsCtx();
  const { busyId, toggle, remove } = useSubscriptionWrites();
  const [adding, setAdding] = useState(false);
  const [removing, setRemoving] = useState<Subscription | null>(null);

  return (
    <section
      aria-label={`Subscribers to ${tile.title}`}
      className="flex-1 min-w-0 flex flex-col"
    >
      <div className="px-4 py-3 border-b border-line_hair flex items-start gap-4 flex-shrink-0">
        <div className="flex-1 min-w-0">
          <TileSummary tile={tile} heading />
        </div>
        <div className="flex flex-col items-end gap-1.5 flex-shrink-0">
          <div className="flex items-center gap-2">
            {tile.mine.length ? <SubscribedMark mine={tile.mine} withLabel /> : null}
            {canAdd(tile, ctx.developer) ? (
              <button
                type="button"
                onClick={() => setAdding(true)}
                className="cc-btn-primary text-[12px] flex items-center gap-1 whitespace-nowrap"
              >
                <PlusIcon className="w-3.5 h-3.5" />
                Add subscriber
              </button>
            ) : null}
          </div>
          <TileCounts tile={tile} />
        </div>
      </div>

      <SubscribersTable
        tile={tile}
        busyId={busyId}
        onToggle={toggle}
        onRemove={setRemoving}
      />

      {adding ? (
        <AddSubscriptionModal tile={tile} onClose={() => setAdding(false)} />
      ) : null}
      {removing ? (
        <ConfirmModal
          title="Remove this subscription?"
          message={removeMessage(removing, tile)}
          confirmLabel="Yes, remove"
          onConfirm={() => {
            remove(removing);
            setRemoving(null);
          }}
          onCancel={() => setRemoving(null)}
        />
      ) : null}
    </section>
  );
};

export default SubscriberPane;
