import { describe, expect, it } from "vitest";
import { basketSums, storeParts, weekParts } from "@/pages/itemComps/dev/utils/receipts";
import type { CartPart, CartSums } from "@/interfaces/itemComps";

const none = { carts: 0, items: 0, spend: 0, small: 0 };
const list = (all: CartSums) => ({ all, deal: all, regular: none, codes: [], counts: [] });
const part = (store: string, a: number, b: number, both = 0): CartPart => ({
  store,
  A: list({ ...none, carts: a, spend: a * 10 }),
  B: list({ ...none, carts: b, spend: b * 20 }),
  both,
});

describe("carts by store and by week", () => {
  it("adds each store up over its weeks, most carts first", () => {
    const stores = storeParts([part("1", 5, 5, 5), part("2", 4, 4), part("1", 1, 0)]);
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
      weekParts(plan, parts, failed, ["w1", "w2", "w3"].map(days), store).map((w) => w.parts && [basketSums(w.parts).A.all.carts, basketSums(w.parts).B.all.carts]);
    expect(weeks([], null)).toEqual([null, [9, 1], null]);
    expect(weeks(["b", "w3"], "1")).toEqual([[3, 1], [2, 1], null]);
  });
});
