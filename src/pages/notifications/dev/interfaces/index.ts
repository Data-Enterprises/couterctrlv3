// Interfaces
import type {
  Audience,
  Subscription,
  TopicScope,
} from "../../../../interfaces/notifications";

/** What a tile stands for, and so what a subscription added from it names. */
export type TileKind = "topic" | "group" | "all";

/** Active subscriptions that reach a topic through a group or All topics. */
export interface TileVia {
  name: string;
  count: number;
}

/** One tile: a topic, a topic group or All topics, with its own subscriptions. */
export interface Tile {
  /** Unique on the page: kind and id. */
  key: string;
  kind: TileKind;
  /** The topic's or group's id; null for All topics. */
  id: number | null;
  audience: Audience;
  title: string;
  description: string | null;
  /** What a subscription to it can be for. A group is per store unless none of its topics are. */
  scope: TopicScope;
  /** A topic's groups, or a group's topics, by name. */
  related: string[];
  /** A group's topics that aren't per store: a one-store subscription never gets them. */
  storeless: string[];
  /** Only for a topic: who else gets it, through which group. */
  via: TileVia[];
  /** Its subscriptions, in the server's order. */
  rows: Subscription[];
  /** Where the signed-in user gets it: their own subscriptions that are on, by store. */
  mine: string[];
  /** Its title, description, names and message type, lowercased, for the search. */
  words: string;
}

/** One audience's tiles: its topics, then its groups (and All topics for developers). */
export interface AudienceTiles {
  topics: Tile[];
  groups: Tile[];
}

/** Both blocks' tiles. */
export type TileBlocks = Record<Audience, AudienceTiles>;
