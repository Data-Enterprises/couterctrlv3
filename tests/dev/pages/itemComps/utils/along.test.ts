import { describe, expect, it } from "vitest";
import { alongItems, sortedAlong } from "@/pages/itemComps/dev/utils/along";
import { basketSums } from "@/pages/itemComps/dev/utils/receipts";
import type { CartPart, ListCarts } from "@/interfaces/itemComps";

const sums = (carts: number) => ({ carts, items: 0, spend: 0, small: 0 });
const held = (carts: number, along: Record<string, number>): ListCarts => ({
  all: sums(carts),
  deal: sums(0),
  regular: sums(carts),
  codes: Object.keys(along),
  counts: Object.values(along),
});
const parts: CartPart[] = [
  { store: "1", A: held(50, { x1: 10, x2: 5 }), B: held(20, { x1: 4, x3: 6 }), both: 5 },
  { store: "2", A: held(50, { x1: 10 }), B: held(20, { x1: 4 }), both: 0 },
];
const items = alongItems(parts, basketSums(parts), { x1: "Bread", x2: "Chips", x3: "Ice" });

describe("items bought with the lists", () => {
  it("gives each item its share of each list's own carts, across stores", () => {
    expect(items).toEqual([
      { code: "x1", name: "Bread", carts: { A: 20, B: 8 }, share: { A: 20, B: 20 } },
      { code: "x2", name: "Chips", carts: { A: 5, B: 0 }, share: { A: 5, B: 0 } },
      { code: "x3", name: "Ice", carts: { A: 0, B: 6 }, share: { A: 0, B: 15 } },
    ]);
  });

  it("lists the most common, or only what leans to one list", () => {
    expect(sortedAlong(items, "common").map((i) => i.name)).toEqual(["Bread", "Ice", "Chips"]);
    expect(sortedAlong(items, "A").map((i) => i.name)).toEqual(["Chips"]);
    expect(sortedAlong(items, "B").map((i) => i.name)).toEqual(["Ice"]);
  });
});
