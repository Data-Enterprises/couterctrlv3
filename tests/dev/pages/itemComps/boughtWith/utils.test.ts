import { describe, expect, it } from "vitest";
import { alongFigures, alongItems, alongScale, leanText, sortedAlong } from "@/pages/itemComps/dev/boughtWith/utils";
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
const names = { A: "Coke", B: "Pepsi" };
const total = basketSums(parts);
const items = alongItems(parts, total, { x1: "Bread", x2: "Chips", x3: "Ice" });

describe("bought with", () => {
  it("gives each item its share of each list's own carts, across stores", () => {
    expect(items).toEqual([
      { code: "x1", name: "Bread", share: { A: 20, B: 20 } },
      { code: "x2", name: "Chips", share: { A: 5, B: 0 } },
      { code: "x3", name: "Ice", share: { A: 0, B: 15 } },
    ]);
  });

  it("orders by most common, or by how far each leans to one list", () => {
    expect(sortedAlong(items, "common").map((i) => i.name)).toEqual(["Bread", "Ice", "Chips"]);
    expect(sortedAlong(items, "A")[0].name).toBe("Chips");
    expect(sortedAlong(items, "B")[0].name).toBe("Ice");
  });

  it("says which list an item leans to, and calls under a point even", () => {
    expect(items.map((i) => leanText(i.share, names))).toEqual(["Even", "Coke +5.0 pts", "Pepsi +15.0 pts"]);
    expect(leanText({ A: 4.2, B: 5.1 }, names)).toBe("Even");
  });

  it("ends the scale past the biggest share, in whole quarters", () => {
    expect(alongScale(items)).toBe(20);
    expect(alongScale([{ code: "", name: "", share: { A: 20.1, B: 0 } }])).toBe(24);
    expect(alongScale([])).toBe(4);
  });

  it("leads with the carts holding both, A's most common item and what leans to B", () => {
    expect(alongFigures(items, total, names)).toMatchObject([
      { value: "5", sub: "5.0% of Coke carts | 12.5% of Pepsi carts" },
      { value: "Bread", sub: "in 20.0% of Coke carts" },
      { value: "Ice", sub: "+15.0 pts more often with Pepsi" },
    ]);
  });
});
