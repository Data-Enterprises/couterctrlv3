// Utils
import { AUDIENCE_LABEL, isDeveloper, personLabel, storeLabel } from "../../utils";

// Interfaces
import type { Store, User } from "../../../../../interfaces";
import type {
  CreateSubscriptionRequest,
  TopicScope,
} from "../../../../../interfaces/notifications";
import type { Tile } from "../../interfaces";
import type { PickItem, SubscriptionDraft } from "../interfaces";

/** The server's `msg` when an identical row was already there; it turns that one back on. */
export const ALREADY_EXISTS = "Subscription already exists";

/** The tile gets mail only on an every-store row: its alerts aren't about one store. */
export const everyStoreOnly = (tile: Tile) => tile.scope !== "store";

/**
 * Only developer-level people can be subscribed: to a developer email, or to
 * one sent only on an every-store row. A one-topic company report's customer
 * version is the server's one exception, for now every company's.
 */
export const developersOnly = (tile: Tile) =>
  tile.audience === "developer" ||
  (everyStoreOnly(tile) && !(tile.kind === "topic" && tile.scope === "company"));

/**
 * Whether the row may be for every store: the server takes that only when the
 * caller and the subscriber are both at the developer level.
 */
export const fullAccess = (callerDeveloper: boolean, subscriber: User | undefined) =>
  callerDeveloper && isDeveloper(subscriber?.user_level);

/** Who can be subscribed to the tile: active, with an email (the server refuses anyone else), by name. */
export const subscriberItems = (users: User[], tile: Tile): PickItem[] =>
  users
    .filter((u) => Boolean(u.active) && Boolean(u.email?.trim()))
    .filter((u) => !developersOnly(tile) || isDeveloper(u.user_level))
    .map((u) => ({
      id: u.id,
      label: personLabel(u),
      sublabel: `${u.email} | ${isDeveloper(u.user_level) ? "Developer level" : `Level ${u.user_level}`}`,
    }))
    .sort((a, b) => a.label.localeCompare(b.label));

/**
 * The stores a row can be for. A developer may name any store the app has for
 * them (their base groups' stores, which list a store once per group, and their
 * assigned ones); anyone else, only the stores assigned to them.
 */
export const storeItems = (
  developer: boolean,
  assigned: Store[],
  all: Store[],
): PickItem[] => {
  const byId = new Map<number, Store>();
  for (const s of developer ? [...all, ...assigned] : assigned)
    if (!byId.has(s.storeid)) byId.set(s.storeid, s);
  return [...byId.values()]
    .sort((a, b) => (parseInt(a.store_number) || 0) - (parseInt(b.store_number) || 0))
    .map((s) => ({ id: s.storeid, label: storeLabel(s) }));
};

/** The items whose label or sublabel holds the search. */
export const matchItems = (items: PickItem[], search: string) => {
  const q = search.trim().toLowerCase();
  return q
    ? items.filter((i) => `${i.label} ${i.sublabel ?? ""}`.toLowerCase().includes(q))
    : items;
};

/** The draft with Every store taken out when the new subscriber can't have it. */
export const fitDraft = (d: SubscriptionDraft, full: boolean): SubscriptionDraft =>
  full || d.store !== "every" ? d : { ...d, store: null };

/** Every field the tile needs is filled, with nothing the server would refuse on sight. */
export const canSubmit = (d: SubscriptionDraft, tile: Tile, full: boolean) => {
  if (d.userId === null) return false;
  if (everyStoreOnly(tile)) return true;
  if (d.store === null) return false;
  return d.store !== "every" || full;
};

/** The POST body, or null while the subscriber or a needed store is missing. */
export const toRequest = (
  d: SubscriptionDraft,
  tile: Tile,
): CreateSubscriptionRequest | null => {
  const every = everyStoreOnly(tile);
  if (d.userId === null || (d.store === null && !every)) return null;
  return {
    user_id: d.userId,
    storeid: every || d.store === "every" || d.store === null ? null : d.store,
    topic_id: tile.kind === "topic" ? tile.id : null,
    topic_group_id: tile.kind === "group" ? tile.id : null,
    all_topics: tile.kind === "all",
  };
};

/** In place of the store list, for a tile that gets mail only on an every-store row. */
export const noStoreNote = (scope: TopicScope) =>
  scope === "company"
    ? "Every company: this is one report per company, not about a store."
    : "Every store: these alerts aren't about a store.";

/** Said when a group picked for one store holds topics that aren't per store. */
export const storeNote = (d: SubscriptionDraft, tile: Tile) =>
  typeof d.store === "number" && tile.storeless.length
    ? `${tile.storeless.join(" | ")} in ${tile.title} isn't about one store, so a subscription for one store never gets it.`
    : null;

/** What the picked subscriber may get, said under the list. */
export const subscriberNote = (
  callerDeveloper: boolean,
  subscriber: User | undefined,
  tile: Tile,
) => {
  if (!subscriber || everyStoreOnly(tile)) return null;
  if (fullAccess(callerDeveloper, subscriber))
    return "Developer level: one store or every store.";
  return isDeveloper(subscriber.user_level)
    ? "One of your stores."
    : "Only a store assigned to them.";
};

/** The subscription in one sentence, once it's complete. */
export const draftSummary = (
  d: SubscriptionDraft,
  tile: Tile,
  subscriber: PickItem | undefined,
  store: PickItem | undefined,
) => {
  const every = everyStoreOnly(tile);
  if (!subscriber || (d.store !== "every" && !store && !every)) return null;
  const target = tile.kind === "all" ? "every topic" : tile.title;
  const where = every
    ? tile.scope === "company"
      ? "every company"
      : "every store"
    : d.store === "every"
      ? "every store"
      : store?.label;
  return `${subscriber.label} gets the ${AUDIENCE_LABEL[tile.audience].toLowerCase()} version of ${target} for ${where}.`;
};
