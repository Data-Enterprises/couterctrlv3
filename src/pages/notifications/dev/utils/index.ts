// Interfaces
import type {
  Audience,
  NotificationsTab,
  NotificationTopic,
  Subscription,
  TopicGroup,
  TopicScope,
} from "../../../../interfaces/notifications";
import type { AudienceTiles, Tile, TileKind, TileVia } from "../interfaces";

/**
 * The server's DEVELOPER_USER_LEVEL (goliath models/notifications.py). At or
 * above it a caller manages any subscription. The server decides; this only
 * shapes the page so it offers what the server will accept.
 */
export const DEVELOPER_LEVEL = 8;

export const isDeveloper = (level: number | null | undefined) =>
  (level ?? 0) >= DEVELOPER_LEVEL;

/** The page's tabs. */
export const NOTIFICATION_TABS: { id: NotificationsTab; label: string }[] = [
  { id: "topics", label: "Topics" },
  { id: "subscribers", label: "Subscribers" },
];

/** Which version of the email, in words. */
export const AUDIENCE_LABEL: Record<Audience, string> = {
  developer: "Developer",
  customer: "Customer",
};

/** The audience tag's colours. Neither is a grade or a warning, so neutral. */
export const AUDIENCE_TAG: Record<Audience, string> = {
  developer: "bg-brand_navy/[0.08] text-brand_navy",
  customer: "bg-fill_muted text-content",
};

/** A topic tile: Sales Summary's card, with the theme's navy shadow. */
export const TILE_CARD = "rounded-[10px] border border-brand_line bg-brand_paper shadow-card";

/** The tiles' grid: as many 280px columns as fit. */
export const TILE_GRID = "grid grid-cols-[repeat(auto-fill,minmax(280px,1fr))] gap-3";

/** The loading skeleton's tiles: how many, and the widths of their counts line and two buttons. */
export const TILE_SKETCH = { tiles: 6, summary: "120px", counts: "40%", buttons: ["84px", "52px"] };

/** The loading skeleton's subscriber table: Store, Since, On and Remove, after the name. */
export const SUBSCRIBER_SKETCH_COLS = ["120px", "72px", "40px", "24px"];

/** Each block's heading strip, tinted like its audience tag. */
export const BLOCK_HEAD: Record<Audience, string> = {
  customer: "bg-fill_soft",
  developer: "bg-brand_navy/[0.06]",
};

/** Each audience's heading, on its block and in the topic list. */
export const BLOCK_TITLE: Record<Audience, string> = {
  customer: "Customer emails",
  developer: "Developer emails",
};

/** A tile's scope tag; per store, the usual, goes untagged. */
export const SCOPE_LABEL: Record<TopicScope, string> = {
  store: "Per store",
  company: "Per company",
  none: "System",
};

/** The caption before a tile's related names: a topic's groups, a group's topics. */
export const RELATED_CAPTION: Record<TileKind, string> = {
  topic: "Groups",
  group: "Topics",
  all: "",
};

/** The All topics tile's name: the developer version of every message type. */
export const ALL_TOPICS = "All topics";

const ALL_TOPICS_DESCRIPTION = "The developer version of every message type, listed here or not";

/** A block with no tiles: the developer one below the developer level. */
export const NO_TILES: AudienceTiles = { topics: [], groups: [] };

/** A message type as people say it: "import_failure" is "Import failure". */
export const topicLabel = (messageType: string) => {
  const words = messageType.replace(/[_-]/g, " ").trim();
  return words ? words[0].toUpperCase() + words.slice(1) : messageType;
};

/**
 * A store as the lists print it, or "Every store" for an all-store row. Store
 * names often carry their number already ("027 - IGA GLASGOW KY"), so the
 * number goes in front only of a name that doesn't start with one.
 */
export const storeLabel = (s: {
  storeid: number | null;
  store_number: string | number | null;
  store_name: string | null;
}) => {
  if (s.storeid === null) return "Every store";
  const name = s.store_name?.trim();
  const number = s.store_number == null ? "" : String(s.store_number).trim();
  if (!name) return number ? `Store ${number}` : `Store ${s.storeid}`;
  if (/^\d/.test(name) || !number) return name;
  return `${number} - ${name}`;
};

/** Where a row applies: its store, Every store, or Every company for a report that's one per company. */
export const whereLabel = (s: Subscription, scope: TopicScope) =>
  s.storeid === null && scope === "company" ? "Every company" : storeLabel(s);

/** A person's full name, or their username when they have none. */
export const personLabel = (p: {
  first_name: string | null;
  last_name: string | null;
  username: string | null;
}) =>
  [p.first_name, p.last_name]
    .map((n) => n?.trim())
    .filter(Boolean)
    .join(" ") ||
  p.username ||
  "Unknown user";

const words = (parts: (string | null | undefined)[]) =>
  parts.filter(Boolean).join(" ").toLowerCase();

const activeCount = (rows: Subscription[], test: (s: Subscription) => boolean) =>
  rows.filter((s) => s.active && test(s)).length;

/** The tile's fields that come from its rows: the rows, and where the signed-in user is on. */
const withRows = (rows: Subscription[], scope: TopicScope, userid: number) => ({
  rows,
  mine: rows
    .filter((r) => r.active && r.user_id === userid)
    .map((r) => whereLabel(r, scope)),
});

const topicTile = (
  t: NotificationTopic,
  groups: TopicGroup[],
  subs: Subscription[],
  userid: number,
): Tile => {
  const via: TileVia[] = groups
    .filter((g) => t.topic_groups.includes(g.name))
    .map((g) => ({ name: g.name, count: activeCount(subs, (s) => s.topic_group_id === g.id) }));
  if (t.audience === "developer")
    via.push({ name: ALL_TOPICS, count: activeCount(subs, (s) => s.all_topics) });
  return {
    key: `topic-${t.id}`,
    kind: "topic",
    id: t.id,
    audience: t.audience,
    title: topicLabel(t.message_type),
    description: t.description,
    scope: t.scope,
    related: t.topic_groups,
    storeless: [],
    via: via.filter((v) => v.count > 0),
    ...withRows(subs.filter((s) => s.topic_id === t.id), t.scope, userid),
    words: words([topicLabel(t.message_type), t.message_type, t.description, ...t.topic_groups]),
  };
};

/**
 * A group's scope: per store while any of its topics is, since a one-store row
 * gets those. One with none gets mail only on an every-store row.
 */
const groupTile = (
  g: TopicGroup,
  topics: NotificationTopic[],
  subs: Subscription[],
  userid: number,
): Tile => {
  const scopeOf = (mt: string) =>
    topics.find((t) => t.message_type === mt && t.audience === g.audience)?.scope ?? "store";
  const storeless = g.topics.filter((mt) => scopeOf(mt) !== "store");
  const allStoreless = g.topics.length > 0 && storeless.length === g.topics.length;
  const scope: TopicScope = !allStoreless
    ? "store"
    : storeless.every((mt) => scopeOf(mt) === "company")
      ? "company"
      : "none";
  return {
    key: `group-${g.id}`,
    kind: "group",
    id: g.id,
    audience: g.audience,
    title: g.name,
    description: g.description,
    scope,
    related: g.topics.map(topicLabel),
    storeless: allStoreless ? [] : storeless.map(topicLabel),
    via: [],
    ...withRows(subs.filter((s) => s.topic_group_id === g.id), scope, userid),
    words: words([g.name, g.description, ...g.topics, ...g.topics.map(topicLabel)]),
  };
};

const allTopicsTile = (subs: Subscription[], userid: number): Tile => ({
  key: "all",
  kind: "all",
  id: null,
  audience: "developer",
  title: ALL_TOPICS,
  description: ALL_TOPICS_DESCRIPTION,
  scope: "store",
  related: [],
  storeless: [],
  via: [],
  ...withRows(subs.filter((s) => s.all_topics), "store", userid),
  words: words([ALL_TOPICS, ALL_TOPICS_DESCRIPTION]),
});

/**
 * One audience's tiles: its topics by name, then its groups in the server's
 * order, with All topics first among the developer groups. `userid` is who is
 * signed in, for their own mark.
 */
export const buildTiles = (
  audience: Audience,
  topics: NotificationTopic[],
  groups: TopicGroup[],
  subs: Subscription[],
  userid: number,
): AudienceTiles => {
  const ofAudience = groups.filter((g) => g.audience === audience);
  const groupTiles = ofAudience.map((g) => groupTile(g, topics, subs, userid));
  return {
    topics: topics
      .filter((t) => t.audience === audience)
      .map((t) => topicTile(t, ofAudience, subs, userid))
      .sort((a, b) => a.title.localeCompare(b.title)),
    groups:
      audience === "developer" ? [allTopicsTile(subs, userid), ...groupTiles] : groupTiles,
  };
};

/**
 * The tile as the search leaves it: whole when its own words match, with only
 * the matching subscriptions when some of those do, or null when nothing does.
 */
export const matchTile = (tile: Tile, search: string): Tile | null => {
  const q = search.trim().toLowerCase();
  if (!q || tile.words.includes(q)) return tile;
  const rows = tile.rows.filter((r) =>
    words([personLabel(r), r.username, r.email, whereLabel(r, tile.scope)]).includes(q),
  );
  return rows.length ? { ...tile, rows } : null;
};

/** A block's tiles as the search leaves them. */
export const searchTiles = (block: AudienceTiles, search: string): AudienceTiles => ({
  topics: block.topics.map((t) => matchTile(t, search)).filter((t): t is Tile => t !== null),
  groups: block.groups.map((t) => matchTile(t, search)).filter((t): t is Tile => t !== null),
});

/** A tile's on and off counts, or null when it has no subscriptions. */
export const onOffLabel = (rows: Subscription[]) => {
  if (!rows.length) return null;
  const on = rows.filter((r) => r.active).length;
  const off = rows.length - on;
  return off ? `${on} on | ${off} off` : `${on} on`;
};

/** How many more get a topic through its groups and All topics, or null when nobody does. */
export const viaLabel = (via: TileVia[]) => {
  const total = via.reduce((n, v) => n + v.count, 0);
  return total ? `+${total} via ${via.map((v) => v.name).join(" | ")}` : null;
};

/** The same, one group at a time, for its tooltip. */
export const viaTitle = (via: TileVia[]) =>
  via.map((v) => `${v.name}: ${v.count} on`).join(" | ");

/** The signed-in user's mark's tooltip: where they get it. */
export const mineTitle = (mine: string[]) => `You get this for ${mine.join(" | ")}`;

/**
 * Whether this caller can add to the tile. Below the developer level the
 * server takes only a customer row for one of the caller's stores, which a
 * tile that isn't per store never gets mail on.
 */
export const canAdd = (tile: Tile, developer: boolean) =>
  developer || (tile.audience === "customer" && tile.scope === "store");

/** What the page says in place of its tabs when a read failed; null otherwise. */
export const bodyMessage = (loadError: string | null) =>
  loadError ? `Notifications could not be read: ${loadError}` : null;

/** A read the tiles need has not landed yet, so the page draws its skeleton. */
export const stillReading = (...reads: (unknown[] | null)[]) => reads.some((r) => r === null);
