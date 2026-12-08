import { describe, expect, it } from "vitest";
import { alongFigures, alongIn, alongItems, itemFigures, leanText, sortedAlong } from "@/pages/itemComps/dev/boughtWith/utils";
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

  it("says which list an item leans to, and calls under a point even", () => {
    expect(items.map((i) => leanText(i.share, names))).toEqual(["Even", "Coke +5.0 pts", "Pepsi +15.0 pts"]);
    expect(leanText({ A: 4.2, B: 5.1 }, names)).toBe("Even");
  });

  it("counts an item in one store's carts, with nothing to show where a list had none", () => {
    expect(alongIn([parts[0]], "x3")).toEqual({ held: { A: 0, B: 6 }, carts: { A: 50, B: 20 }, share: { A: 0, B: 30 } });
    expect(alongIn([], "x3").share).toEqual({ A: null, B: null });
  });

  it("gives the open item's carts beside its shares, and how it leans", () => {
    const figures = (i: number) => itemFigures(items[i], total, names).map((f) => [f.value, f.sub]);
    expect(figures(0)).toEqual([["20.0%", "20 of 100"], ["20.0%", "8 of 40"], ["Even", "Under a point apart"]]);
    expect(figures(2)[2]).toEqual(["Pepsi +15.0 pts", "Only in Pepsi carts"]);
    expect(itemFigures({ ...items[0], share: { A: 5, B: 2 } }, total, names)[2].sub).toBe("2.5 times as often");
  });

  it("leads with the carts holding both, then each list's most common item and the one leaning furthest to it", () => {
    expect(alongFigures(items, total, names).map((f) => [f.value, f.sub])).toEqual([
      ["5", "5.0% of Coke | 12.5% of Pepsi"],
      ["Bread", "20.0% of Coke carts"],
      ["Chips", "Coke +5.0 pts"],
      ["Bread", "20.0% of Pepsi carts"],
      ["Ice", "Pepsi +15.0 pts"],
    ]);
  });
});
