import { describe, expect, it } from "vitest";
import { alongItems, alongMoved, sortedAlong } from "@/pages/itemComps/dev/utils/along";
import { basketSums } from "@/pages/itemComps/dev/utils/carts";
import type { CartPart } from "@/interfaces/itemComps";

const sums = (carts: number) => ({ carts, items: 0, spend: 0, small: 0 });
const list = (carts: number) => ({ all: sums(carts), deal: sums(0), regular: sums(carts) });
const part = (store: string, a: number, b: number): CartPart => ({ store, A: list(a), B: list(b), both: 0 });
const carts = { now: basketSums([part("1", 50, 20), part("2", 50, 20)]), prior: basketSums([part("1", 100, 50)]) };
const along = {
  now: [
    { store: "1", codes: ["x1", "x2", "x3"], A: [10, 5, 0], B: [4, 0, 6] },
    { store: "2", codes: ["x1"], A: [10], B: [4] },
  ],
  prior: [{ store: "1", codes: ["x1", "x3", "gone"], A: [15, 0, 9], B: [10, 10, 9] }],
};
const items = alongItems(along, carts, { x1: "Bread", x2: "Chips", x3: "Ice" });

describe("items bought with the lists", () => {
  it("gives each item its share of each list's own carts across stores, now and before", () => {
    expect(items).toEqual([
      { code: "x1", name: "Bread", carts: { A: 20, B: 8 }, share: { A: 20, B: 20 }, prior: { carts: { A: 15, B: 10 }, share: { A: 15, B: 20 } } },
      { code: "x2", name: "Chips", carts: { A: 5, B: 0 }, share: { A: 5, B: 0 }, prior: { carts: { A: 0, B: 0 }, share: { A: 0, B: 0 } } },
      { code: "x3", name: "Ice", carts: { A: 0, B: 6 }, share: { A: 0, B: 15 }, prior: { carts: { A: 0, B: 10 }, share: { A: 0, B: 20 } } },
    ]);
  });

  it("changes in points, and calls an item in none of the prior baskets New", () => {
    expect(items.map((i) => alongMoved(i, "in"))).toEqual([
      { A: { text: "+5.0 pts", up: true }, B: { text: "0.0 pts", up: null } },
      { A: { text: "New", up: null }, B: undefined },
      { A: { text: "0.0 pts", up: null }, B: { text: "-5.0 pts", up: false } },
    ]);
    expect(alongMoved(items[0], "loading")).toEqual({ A: "loading", B: "loading" });
    expect(alongMoved(items[1], "failed")).toEqual({ A: undefined, B: undefined });
  });

  it("calls nothing New against weeks with no baskets to be in", () => {
    const [bread] = alongItems({ now: along.now, prior: [] }, { now: carts.now, prior: basketSums([]) }, {});
    expect(alongMoved(bread, "in")).toEqual({ A: undefined, B: undefined });
  });

  it("lists the most common, or only what leans to one list", () => {
    expect(sortedAlong(items, "common").map((i) => i.name)).toEqual(["Bread", "Ice", "Chips"]);
    expect(sortedAlong(items, "A").map((i) => i.name)).toEqual(["Chips"]);
    expect(sortedAlong(items, "B").map((i) => i.name)).toEqual(["Ice"]);
  });
});
