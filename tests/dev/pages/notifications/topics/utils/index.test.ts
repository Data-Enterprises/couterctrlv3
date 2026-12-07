import { describe, expect, it } from "vitest";
import { blockSummary, emptyBlock } from "@/pages/notifications/dev/topics/utils";

// Interfaces
import type { Subscription } from "@/interfaces/notifications";
import type { Tile } from "@/pages/notifications/dev/interfaces";

const tile = (key: string, rows: number): Tile => ({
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
  rows: Array.from({ length: rows }, (_, i) => ({ id: i }) as Subscription),
  mine: [],
  words: "",
});

describe("a block's heading", () => {
  it("counts its topics and every subscription on its tiles, groups included", () => {
    expect(blockSummary({ topics: [tile("a", 2), tile("b", 0)], groups: [tile("g", 1)] })).toBe(
      "2 topics | 3 subscriptions",
    );
    expect(blockSummary({ topics: [tile("a", 1)], groups: [] })).toBe("1 topic | 1 subscription");
  });

  it("says whether it is empty or the search emptied it", () => {
    expect(emptyBlock("customer", false)).toBe("No customer topics yet.");
    expect(emptyBlock("developer", true)).toBe("No developer topics match.");
  });
});
