import { describe, expect, it } from "vitest";
import { alongFigures, alongIn, itemFigures, leanText } from "@/pages/itemComps/dev/boughtWith/utils";
import { alongItems } from "@/pages/itemComps/dev/utils/along";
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
  it("says which list an item leans to, and calls under a point even", () => {
    expect(items.map((i) => leanText(i.share, names))).toEqual(["Even", "Coke by 5.0 pts", "Pepsi by 15.0 pts"]);
    expect(leanText({ A: 4.2, B: 5.1 }, names)).toBe("Even");
  });

  it("counts an item in one store's carts, with nothing to show where a list had none", () => {
    expect(alongIn([parts[0]], "x3")).toEqual({ held: { A: 0, B: 6 }, carts: { A: 50, B: 20 }, share: { A: 0, B: 30 } });
    expect(alongIn([], "x3").share).toEqual({ A: null, B: null });
  });

  it("gives the open item's carts beside its shares, and how it leans", () => {
    const figures = (i: number) => itemFigures(items[i], total, names).map((f) => [f.value, f.sub]);
    expect(figures(0)).toEqual([["20.0%", "20 of 100"], ["20.0%", "8 of 40"], ["Even", "Under a point apart"]]);
    expect(figures(2)[2]).toEqual(["Pepsi by 15.0 pts", "Only in Pepsi baskets"]);
    expect(itemFigures({ ...items[0], share: { A: 5, B: 2 } }, total, names)[2].sub).toBe("2.5 times as often");
  });

  it("leans nowhere when only one list has carts", () => {
    const only: CartPart[] = [{ store: "1", A: held(50, { x1: 10 }), B: held(0, {}), both: 0 }];
    const [bread] = alongItems(only, basketSums(only), { x1: "Bread" });
    expect(itemFigures(bread, basketSums(only), names).map((f) => [f.value, f.sub])).toEqual([
      ["20.0%", "10 of 50"],
      ["—", "0 of 0"],
      ["—", "No Pepsi baskets to compare"],
    ]);
  });

  it("leads with the carts holding both, then each list's most common item and the one leaning furthest to it", () => {
    expect(alongFigures(items, total, names).map((f) => [f.value, f.sub])).toEqual([
      ["5", "5.0% of Coke | 12.5% of Pepsi"],
      ["Bread", "20.0% of Coke baskets"],
      ["Chips", "Coke by 5.0 pts"],
      ["Bread", "20.0% of Pepsi baskets"],
      ["Ice", "Pepsi by 15.0 pts"],
    ]);
  });
});
