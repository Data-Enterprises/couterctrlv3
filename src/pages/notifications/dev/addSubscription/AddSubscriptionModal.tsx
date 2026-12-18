// Hooks
import { useState } from "react";
import { useNotificationsCtx } from "../hooks";
import { useCreateSubscription } from "./hooks";

// Utils
import {
  canSubmit,
  draftSummary,
  everyStoreOnly,
  fitDraft,
  fullAccess,
  storeItems,
  storeNote,
  subscriberItems,
  subscriberNote,
  toRequest,
} from "./utils";

// Interfaces
import type { Tile } from "../interfaces";
import type { SubscriptionDraft } from "./interfaces";

// Components
import Modal from "../../../../components-dev/Modal";
import AudienceTag from "../components/AudienceTag";
import SubscriberSection from "./components/SubscriberSection";
import StoreSection from "./components/StoreSection";
import NoStoreNote from "./components/NoStoreNote";

interface AddSubscriptionModalProps {
  /** What the subscription names: the tile Add was pressed on. */
  tile: Tile;
  onClose: () => void;
}

/**
 * Add to a tile: who, and for which store. It offers only what the server will
 * accept from this caller for this subscriber; whether a store is assigned to
 * the subscriber is the server's to check, and it says so.
 */
const AddSubscriptionModal = ({ tile, onClose }: AddSubscriptionModalProps) => {
  const ctx = useNotificationsCtx();
  const { saving, create } = useCreateSubscription(onClose);
  const users = ctx.subscribers ?? [];
  const people = subscriberItems(users, tile);
  const [draft, setDraft] = useState<SubscriptionDraft>(() => ({
    // Most often you are subscribing yourself.
    userId: people.some((p) => p.id === ctx.userid) ? ctx.userid : null,
    store: null,
  }));

  const subscriber = users.find((u) => u.id === draft.userId);
  const full = fullAccess(ctx.developer, subscriber);
  const stores = storeItems(ctx.developer, ctx.assignedStores, ctx.allAvailableStores);
  const ready = canSubmit(draft, tile, full);
  const note = storeNote(draft, tile);
  // Only what can actually be added is said as if it will happen.
  const summary = ready
    ? draftSummary(
        draft,
        tile,
        people.find((p) => p.id === draft.userId),
        stores.find((s) => s.id === draft.store),
      )
    : null;

  const pickSubscriber = (userId: number) =>
    setDraft((d) =>
      fitDraft({ ...d, userId }, fullAccess(ctx.developer, users.find((u) => u.id === userId))),
    );

  const submit = () => {
    const body = toRequest(draft, tile);
    if (body && ready) create(body);
  };

  return (
    <Modal
      isOpen
      onClose={onClose}
      allowClickOutside={false}
      modalClassName="bg-custom-white w-[760px] max-w-[94vw]"
    >
      <div className="p-3">
        <div className="flex items-center gap-2 mb-3">
          <span className="text-[15px] font-semibold text-content">
            Add to {tile.title}
          </span>
          <AudienceTag audience={tile.audience} />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <SubscriberSection
            items={people}
            selected={draft.userId}
            note={subscriberNote(ctx.developer, subscriber, tile)}
            loading={ctx.subscribers === null}
            onPick={pickSubscriber}
          />
          {everyStoreOnly(tile) ? (
            <NoStoreNote scope={tile.scope} />
          ) : (
            <StoreSection
              items={stores}
              store={draft.store}
              canEvery={full}
              onPick={(store) => setDraft((d) => ({ ...d, store }))}
              onEvery={(every) => setDraft((d) => ({ ...d, store: every ? "every" : null }))}
            />
          )}
        </div>

        {note ? <div className="cc-notice text-[11.5px] mt-3">{note}</div> : null}

        <div className="flex items-center gap-3 mt-4 pt-3 border-t border-line_hair">
          <span className="text-[11.5px] text-content/95 flex-1 min-w-0">
            {summary}
          </span>
          <button
            type="button"
            onClick={onClose}
            className="cc-btn-outline text-[12px] text-content px-3"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={submit}
            disabled={!ready || saving}
            className="cc-btn-primary text-[12px]"
          >
            {saving ? "Adding…" : "Add subscription"}
          </button>
        </div>
      </div>
    </Modal>
  );
};

export default AddSubscriptionModal;
