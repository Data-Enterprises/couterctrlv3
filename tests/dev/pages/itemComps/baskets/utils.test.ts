import { describe, expect, it } from "vitest";
import { basketFigures, cartGroups, cartStores, cartWeeks, dealGap, measured, MEASURES } from "@/pages/itemComps/dev/baskets/utils";
import type { CartPart, CartSums } from "@/interfaces/itemComps";
import type { BasketSums } from "@/pages/itemComps/dev/interfaces";

const names = { A: "Coke", B: "Pepsi" };
const none = { carts: 0, items: 0, spend: 0, small: 0 };
const sums: BasketSums = {
  A: {
    all: { carts: 100, items: 1000, spend: 6000, small: 20 },
    deal: { carts: 60, items: 720, spend: 3960, small: 6 },
    regular: { carts: 40, items: 280, spend: 2000, small: 14 },
  },
  B: { all: { ...none, carts: 10, spend: 300 }, deal: none, regular: { ...none, carts: 10, spend: 300 } },
  both: 3,
};

const list = (all: CartSums) => ({ all, deal: all, regular: none, codes: [], counts: [] });
const part = (store: string, a: number, b: number, both = 0): CartPart => ({
  store,
  A: list({ ...none, carts: a, spend: a * 10 }),
  B: list({ ...none, carts: b, spend: b * 20 }),
  both,
});

describe("baskets", () => {
  it("says how many carts each list was in, how many on deal, and how many had both", () => {
    const figures = basketFigures(sums, names);
    expect(figures.map((f) => f.value)).toEqual(["100", "60%", "10", "0%", "3"]);
    // 107 carts: the 3 with both are counted once.
    expect(figures.map((f) => f.sub)).toEqual(["$60.00 average", "60 carts", "$30.00 average", "0 carts", "2.8% of carts"]);
  });

  it("averages over the carts, with a dash where there are none", () => {
    const [deal, , pepsiDeal] = cartGroups(sums, names);
    expect(MEASURES.map((m) => measured(m, deal.sums))).toEqual(["$66.00", "12.0", "10.0%"]);
    expect(MEASURES.map((m) => measured(m, pepsiDeal.sums))).toEqual(["—", "—", "—"]);
  });

  it("sets deal carts against regular ones, with no colour on small carts and nothing without both", () => {
    expect(MEASURES.map((m) => dealGap(m, sums.A))).toEqual([
      { text: "+$16.00", up: true },
      { text: "+5.0", up: true },
      { text: "-25.0 pts", up: null },
    ]);
    expect(MEASURES.map((m) => dealGap(m, sums.B))).toEqual([null, null, null]);
    expect(dealGap(MEASURES[0], { all: none, deal: { ...none, carts: 1, spend: 5 }, regular: { ...none, carts: 1, spend: 5.001 } })).toEqual({
      text: "$0.00",
      up: null,
    });
  });

  it("adds each store up over its weeks, most carts first", () => {
    const stores = cartStores([part("1", 5, 5, 5), part("2", 4, 4), part("1", 1, 0)]);
    expect(stores.map((s) => [s.key, s.sums.A.all.carts, s.sums.B.all.carts])).toEqual([
      ["2", 4, 4],
      ["1", 6, 5],
    ]);
  });

  it("gives a week its carts only once all of it is read", () => {
    const days = (end: string) => ({ start: end, end });
    const plan = { w1: [{ key: "a", ids: ["1"] }, { key: "b", ids: ["2"] }], w2: [{ key: "c", ids: ["3"] }] };
    const parts = { a: [part("1", 3, 1)], c: [part("1", 2, 1), part("2", 7, 0)] };
    const weeks = (failed: string[], store: string | null) =>
      cartWeeks(plan, parts, failed, ["w1", "w2", "w3"].map(days), store).map((w) => [w.values.A, w.values.B]);
    expect(weeks([], null)).toEqual([[null, null], [9, 1], [null, null]]);
    expect(weeks(["b", "w3"], "1")).toEqual([[3, 1], [2, 1], [null, null]]);
  });
});
