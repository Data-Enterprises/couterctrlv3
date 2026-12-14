import { describe, expect, it } from "vitest";
import { alongFigures, alongIn, alongWeeks, itemFigures, leanText, listedLean, stoppedLean, storeMoved } from "@/pages/itemComps/dev/boughtWith/utils";
import { alongItems, alongMoved, sortedAlong, stoppedAlong } from "@/pages/itemComps/dev/utils/along";
import { basketSums } from "@/pages/itemComps/dev/utils/carts";
import type { CartPart } from "@/interfaces/itemComps";

const sums = (carts: number) => ({ carts, items: 0, spend: 0, small: 0 });
const list = (carts: number) => ({ all: sums(carts), deal: sums(0), regular: sums(carts) });
const part = (store: string, a: number, b: number, both = 0): CartPart => ({ store, A: list(a), B: list(b), both });
const names = { A: "Coke", B: "Pepsi" };
const carts = [part("1", 50, 20, 5), part("2", 50, 20)];
const along = [
  { store: "1", codes: ["x1", "x2", "x3"], A: [10, 5, 0], B: [4, 0, 6] },
  { store: "2", codes: ["x1"], A: [10], B: [4] },
];
const total = { now: basketSums(carts), prior: basketSums([part("1", 100, 50, 10)]) };
const items = alongItems({ now: along, prior: [{ store: "1", codes: ["x1", "x3"], A: [15, 10], B: [10, 10] }] }, total, { x1: "Bread", x2: "Chips", x3: "Ice" });
const state = { now: "in", prior: "in" } as const;

describe("bought with", () => {
  it("says which list an item leans to, and calls under a point even", () => {
    expect(items.map((i) => leanText(i.share, names))).toEqual(["Even", "Coke by 5.0 pts", "Pepsi by 15.0 pts"]);
    expect(items.map((i) => listedLean(i.share, names))).toEqual(["Even", "Leans Coke by 5.0", "Leans Pepsi by 15.0"]);
    expect(leanText({ A: 4.2, B: 5.1 }, names)).toBe("Even");
  });

  it("counts an item in one store's carts, with nothing to show where a list had none", () => {
    expect(alongIn([carts[0]], [along[0]], "x3")).toEqual({ held: { A: 0, B: 6 }, carts: { A: 50, B: 20 }, share: { A: 0, B: 30 } });
    expect(alongIn([carts[1]], [along[1]], "x3").share).toEqual({ A: 0, B: 0 });
    expect(alongIn([], [], "x3").share).toEqual({ A: null, B: null });
  });

  it("has no share for a week until both its carts and its items are in", () => {
    const days = { start: "2026-11-29", end: "2026-12-05" };
    const shares = alongWeeks([{ days, carts, along }, { days, carts, along: null }], "x1").map((w) => w.values);
    expect(shares).toEqual([{ A: 20, B: 20 }, { A: null, B: null }]);
  });

  it("gives the open item's carts beside its shares, how it leans, and what each was", () => {
    const figures = (i: number, prior: "in" | "loading" = "in") => itemFigures(items[i], total, names, prior).map((f) => [f.value, f.sub]);
    expect(figures(0)).toEqual([
      ["20.0%", "20 of 100 | was 15 of 100"],
      ["20.0%", "8 of 40 | was 10 of 50"],
      ["Even", "Under a point apart | was Pepsi by 5.0 pts"],
    ]);
    expect(figures(2)[2]).toEqual(["Pepsi by 15.0 pts", "Only in Pepsi baskets | was 10.0 pts"]);
    expect(figures(0, "loading")[0]).toEqual(["20.0%", "20 of 100"]);
    expect(itemFigures({ ...items[0], share: { A: 5, B: 2 } }, total, names, "loading")[2].sub).toBe("2.5 times as often");
  });

  it("lists what was in the baskets only in the weeks before, ranked on its share then, with its drop in points", () => {
    const prior = [{ store: "1", codes: ["x1", "x9", "x8"], A: [15, 20, 0], B: [10, 2, 0] }];
    const stopped = stoppedAlong({ now: along, prior }, total, { x9: "Milk" });
    expect(stopped).toEqual([{ code: "x9", name: "Milk", carts: { A: 0, B: 0 }, share: { A: 0, B: 0 }, prior: { carts: { A: 20, B: 2 }, share: { A: 20, B: 4 } } }]);
    expect(alongMoved(stopped[0], "in")).toEqual({ A: { text: "-20.0 pts", up: false }, B: { text: "-4.0 pts", up: false } });
    expect(stoppedLean(stopped[0], names)).toBe("Leaned Coke by 16.0");
    expect(sortedAlong(stopped, "A", (i) => i.prior.share)).toHaveLength(1);
    expect(sortedAlong(stopped, "B", (i) => i.prior.share)).toEqual([]);
    expect(itemFigures(stopped[0], total, names, "in")[0]).toMatchObject({ value: "0.0%", sub: "0 of 100 | was 20 of 100", tip: "20.0% of Coke baskets in the prior 4 weeks" });
  });

  it("gives a store's share its change in points, and none for a store with no baskets then", () => {
    const store = { key: "1", held: { A: 10, B: 4 }, carts: { A: 50, B: 20 }, share: { A: 20, B: 20 }, prior: { A: 15, B: null } };
    expect([storeMoved(store, "A", "in"), storeMoved(store, "B", "in")]).toEqual([{ text: "+5.0 pts", up: true }, undefined]);
    expect(storeMoved({ ...store, prior: null }, "A", "in")).toBeUndefined();
    expect(storeMoved(store, "A", "loading")).toBe("loading");
  });

  it("leans nowhere when only one list has carts", () => {
    const only = { now: basketSums([part("1", 50, 0)]), prior: basketSums([]) };
    const [bread] = alongItems({ now: [{ store: "1", codes: ["x1"], A: [10], B: [0] }], prior: [] }, only, { x1: "Bread" });
    expect(itemFigures(bread, only, names, "loading").map((f) => [f.value, f.sub])).toEqual([
      ["20.0%", "10 of 50"],
      ["—", "0 of 0"],
      ["—", "No Pepsi baskets to compare"],
    ]);
  });

  it("leads with the carts holding both, then each list's most common item and the one leaning furthest to it", () => {
    const figures = alongFigures(items, total, names, state);
    expect(figures[0].change).toEqual({ text: "-50.0%", up: false });
    expect(figures.map((f) => [f.value, f.sub])).toEqual([
      ["5", "5.0% of Coke | 12.5% of Pepsi | was 10.0% | 20.0%"],
      ["Bread", "20.0% of Coke | was 15.0%"],
      ["Chips", "Coke by 5.0 pts | was Even"],
      ["Bread", "20.0% of Pepsi | was 20.0%"],
      ["Ice", "Pepsi by 15.0 pts | was 10.0 pts"],
    ]);
  });
});
