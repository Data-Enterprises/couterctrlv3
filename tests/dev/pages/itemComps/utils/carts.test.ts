import { describe, expect, it } from "vitest";
import { basketSums, cartLoad, cartNotice, cartParts, dealGap, MEASURES, storeParts, weekParts } from "@/pages/itemComps/dev/utils/carts";
import type { CartPart } from "@/interfaces/itemComps";
import type { BasketSums } from "@/pages/itemComps/dev/interfaces";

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

describe("deal carts against regular ones", () => {
  it("sets deal carts against regular ones, with no colour on small carts and nothing without both", () => {
    expect(MEASURES.map((m) => dealGap(m, sums.A))).toEqual([
      { text: "+$16.00", up: true },
      { text: "+5.0", up: true },
      { text: "-25.0 pts", up: null },
    ]);
    expect(MEASURES.map((m) => dealGap(m, sums.B))).toEqual([null, null, null]);
    expect(dealGap(MEASURES[0], { all: none, deal: { ...none, carts: 2, spend: 10 }, regular: { ...none, carts: 2, spend: 10.002 } })).toEqual({
      text: "$0.00",
      up: null,
    });
  });

  it("takes no average from one basket, so a side with one has no gap", () => {
    const one = { all: none, deal: { ...none, carts: 219, spend: 15800 }, regular: { ...none, carts: 1, spend: 620.76 } };
    expect(MEASURES[0].of(one.regular)).toBeNull();
    expect(dealGap(MEASURES[0], one)).toBeNull();
  });

  it("takes no average for a whole group from one store's baskets, though a store's own sums still have one", () => {
    const carts = (n: number) => ({ carts: n, items: n, spend: n * 50, small: 0 });
    const part = (store: string, deal: number): CartPart => ({ store, A: { all: carts(10), deal: carts(deal), regular: carts(10 - deal) }, B: { all: carts(0), deal: carts(0), regular: carts(0) }, both: 0 });
    const parts = [part("1", 7), part("2", 0)];
    const group = basketSums(parts, true);
    expect(group.A.deal.stores).toBe(1);
    expect(group.A.regular.stores).toBe(2);
    expect(MEASURES[0].of(group.A.deal)).toBeNull();
    expect(MEASURES[0].of(group.A.regular)).toBe(50);
    // One store's own sums, or a store picked, don't count stores.
    expect(MEASURES[0].of(basketSums([parts[0]]).A.deal)).toBe(50);
  });
});

describe("carts by store and by week", () => {
  const list = (carts: number) => ({ all: { ...none, carts }, deal: none, regular: none });
  const part = (store: string, a: number, b: number, both = 0): CartPart => ({ store, A: list(a), B: list(b), both });
  const days = (end: string) => ({ start: end, end });

  it("keeps two shops on one storeid apart", () => {
    const sums = { baskets: 2, items: 9, spend: 40.5, small: 1 };
    const shop = (store_number: string) => ({ storeid: 685, store_number, both: 1, list_a: { all: sums, deal: sums, regular: sums }, list_b: { all: sums, deal: sums, regular: sums } });
    const parts = cartParts([shop("369"), shop("370")]);
    expect(parts.map((p) => p.store)).toEqual(["685|369", "685|370"]);
    expect(parts[0].A.deal).toEqual({ carts: 2, items: 9, spend: 40.5, small: 1 });
  });

  it("gives a week nothing until it is in, and only the store picked", () => {
    const weeks = weekParts({ w1: [part("1", 2, 1), part("2", 7, 0)] }, {}, ["w1", "w2"].map(days), "1");
    expect(weeks.map((w) => w.carts && basketSums(w.carts).A.all.carts)).toEqual([2, null]);
    expect(weeks[0].along).toBeNull();
  });

  it("adds each store up over its weeks, most carts first", () => {
    const along = [{ store: "1", codes: ["x"], A: [1], B: [0] }];
    const stores = storeParts(weekParts({ w1: [part("1", 5, 5, 5), part("2", 4, 4)], w2: [part("1", 1, 0)] }, { w1: along }, ["w1", "w2"].map(days), null));
    expect(stores.map((s) => [s.key, s.sums.A.all.carts, s.sums.B.all.carts, s.along.length])).toEqual([
      ["2", 4, 4, 0],
      ["1", 6, 5, 1],
    ]);
  });

  it("is settled once every week has answered, or can't be asked for", () => {
    const periods = { now: ["w3", "w4"].map(days), prior: ["w1", "w2"].map(days) };
    const load = (held: object, failed: string[], prior = false) => cartLoad(held as Record<string, unknown>, failed, periods, { now: false, prior });
    expect(load({ w3: [] }, [])).toEqual({ state: { now: "loading", prior: "loading" }, held: 1, settled: { now: false, prior: false } });
    expect(load({ w3: [] }, ["w4"], true)).toEqual({ state: { now: "failed", prior: "failed" }, held: 1, settled: { now: true, prior: true } });
    expect(load({ w1: [], w2: [], w3: [], w4: [] }, [], true).state).toEqual({ now: "in", prior: "in" });
  });

  it("leaves it to the item sales to say when they are what didn't load", () => {
    expect(cartNotice({ now: "in", prior: "failed" }, { now: "in", prior: "in" })).toMatch(/^The prior 4 weeks didn't load/);
    expect(cartNotice({ now: "in", prior: "failed" }, { now: "in", prior: "failed" })).toBeNull();
    expect(cartNotice({ now: "failed", prior: "loading" }, { now: "failed", prior: "in" })).toBeNull();
  });
});
