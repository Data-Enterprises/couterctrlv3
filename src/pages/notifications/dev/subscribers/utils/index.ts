// Utils
import { personLabel, whereLabel } from "../../utils";

// Interfaces
import type { Audience, Subscription } from "../../../../../interfaces/notifications";
import type { Tile, TileBlocks, TileKind } from "../../interfaces";

/** What a topic-list row says under its name. */
export const KIND_LABEL: Record<TileKind, string> = {
  topic: "Topic",
  group: "Topic group",
  all: "Every type",
};

/** The subscriber table's columns, left to right. */
export const SUBSCRIBER_COLUMNS: { id: string; label: string; cls: string }[] = [
  { id: "subscriber", label: "Subscriber", cls: "" },
  { id: "store", label: "Store", cls: "" },
  { id: "since", label: "Since", cls: "" },
  { id: "on", label: "On", cls: "text-center w-14" },
  { id: "remove", label: "", cls: "w-10" },
];

const LIST_ORDER: Audience[] = ["customer", "developer"];

/** The topic list's sections: each audience that has tiles, customer first, topics before groups. */
export const listSections = (tiles: TileBlocks) =>
  LIST_ORDER.map((audience) => ({
    audience,
    tiles: [...tiles[audience].topics, ...tiles[audience].groups],
  })).filter((s) => s.tiles.length > 0);

/** The tile the tab shows: the one picked, while the search still lists it, else the first listed. */
export const pickTile = (tiles: TileBlocks, key: string | null): Tile | null => {
  const listed = listSections(tiles).flatMap((s) => s.tiles);
  return listed.find((t) => t.key === key) ?? listed[0] ?? null;
};

/** What the topic list says when it lists nothing. */
export const emptyList = (searching: boolean) =>
  searching ? "No topics match." : "No topics yet.";

/** What removing a row stops, for the question before it goes. */
export const removeMessage = (row: Subscription, tile: Tile) => {
  const where = whereLabel(row, tile.scope);
  return `${personLabel(row)} stops getting ${tile.title} emails for ${
    row.storeid === null ? where.toLowerCase() : where
  }. To pause them instead, untick On.`;
};
