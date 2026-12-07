import { describe, expect, it } from "vitest";
import {
  emptyList,
  listSections,
  pickTile,
  removeMessage,
} from "@/pages/notifications/dev/subscribers/utils";

// Interfaces
import type { Subscription } from "@/interfaces/notifications";
import type { Tile, TileBlocks } from "@/pages/notifications/dev/interfaces";

const tile = (key: string, over: Partial<Tile> = {}): Tile => ({
  key,
  kind: "topic",
  id: 1,
  audience: "customer",
  title: key,
  description: null,
  scope: "store",
  related: [],
  storeless: [],
  via: [],
  rows: [],
  mine: [],
  words: "",
  ...over,
});

const tiles: TileBlocks = {
  customer: { topics: [tile("topic-2")], groups: [] },
  developer: { topics: [tile("topic-1")], groups: [tile("all"), tile("group-10")] },
};

describe("the topic list", () => {
  it("lists customer then developer tiles, topics before groups, leaving out an empty audience", () => {
    expect(listSections(tiles).map((s) => [s.audience, s.tiles.map((t) => t.key)])).toEqual([
      ["customer", ["topic-2"]],
      ["developer", ["topic-1", "all", "group-10"]],
    ]);
    expect(
      listSections({ ...tiles, developer: { topics: [], groups: [] } }).map((s) => s.audience),
    ).toEqual(["customer"]);
  });

  it("shows the picked tile while it is listed, else the first one listed", () => {
    expect(pickTile(tiles, "group-10")?.key).toBe("group-10");
    expect(pickTile(tiles, "topic-9")?.key).toBe("topic-2");
    expect(pickTile(tiles, null)?.key).toBe("topic-2");
    expect(
      pickTile({ customer: { topics: [], groups: [] }, developer: { topics: [], groups: [] } }, null),
    ).toBeNull();
  });

  it("says whether it is empty or the search emptied it", () => {
    expect(emptyList(false)).toBe("No topics yet.");
    expect(emptyList(true)).toBe("No topics match.");
  });
});

describe("removing", () => {
  it("says what removing stops", () => {
    const row = {
      storeid: null,
      store_number: null,
      store_name: null,
      first_name: "Jo",
      last_name: "Lane",
      username: "jlane",
    } as Subscription;
    expect(removeMessage(row, tile("topic-5", { title: "Missing sales company", scope: "company" }))).toBe(
      "Jo Lane stops getting Missing sales company emails for every company. To pause them instead, untick On.",
    );
  });
});
