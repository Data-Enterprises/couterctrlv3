import { describe, expect, it } from "vitest";
import { barHeight, basketFigures, basketRows, cartGroups, dealShare, dealTop, storeCells } from "@/pages/itemComps/dev/baskets/utils";
import { measured, MEASURES } from "@/pages/itemComps/dev/utils/carts";
import type { BasketSums } from "@/pages/itemComps/dev/interfaces";

const names = { A: "Coke", B: "Pepsi" };
const none = { carts: 0, items: 0, spend: 0, small: 0 };
const now: BasketSums = {
  A: {
    all: { carts: 100, items: 1000, spend: 6000, small: 20 },
    deal: { carts: 60, items: 720, spend: 3960, small: 6 },
    regular: { carts: 40, items: 280, spend: 2000, small: 14 },
  },
  B: { all: { ...none, carts: 10, spend: 300 }, deal: none, regular: { ...none, carts: 10, spend: 300 } },
  both: 3,
};
const prior: BasketSums = {
  A: { all: { carts: 80, items: 720, spend: 4000, small: 20 }, deal: { ...none, carts: 40 }, regular: { ...none, carts: 40 } },
  B: { all: none, deal: none, regular: none },
  both: 2,
};

describe("baskets", () => {
  it("says how many carts each list was in, how many on deal, and how many had both", () => {
    const figures = basketFigures({ now, prior }, names, { now: "in", prior: "in" });
    expect(figures.map((f) => f.value)).toEqual(["100", "60.0%", "10", "0.0%", "3"]);
    expect(figures.map((f) => f.change)).toEqual([{ text: "+25.0%", up: true }, { text: "+10.0 pts", up: true }, undefined, undefined, { text: "+50.0%", up: true }]);
    // 107 carts now and 78 before: the ones with both are counted once.
    expect(figures.map((f) => f.sub)).toEqual(["vs prior 80", "vs prior 50.0%", "vs prior 0", "vs prior —", "2.8% of baskets | prior 2.6%"]);
    expect(basketFigures({ now, prior }, names, { now: "in", prior: "loading" }).at(-1)).toMatchObject({ change: "loading", sub: "2.8% of baskets" });
  });

  it("measures all of each list's carts against the weeks before, with no colour on small carts", () => {
    const rows = basketRows({ now, prior }, "in");
    expect(rows.map((r) => r.values.A?.text)).toEqual(["$60.00", "10.0", "20.0%"]);
    expect(rows.map((r) => r.changes?.A)).toEqual([{ text: "+20.0%", up: true }, { text: "+1.0", up: true }, { text: "-5.0 pts", up: null }]);
    expect(rows.map((r) => r.changes?.B)).toEqual([undefined, undefined, undefined]);
  });

  it("gives a store's four sets of carts their change on the weeks before, and none for a store that had no carts then", () => {
    const [spend] = MEASURES;
    const cells = storeCells(spend, now, prior, "in");
    expect(cells.map((c) => c.value)).toEqual(["$66.00", "$50.00", "—", "$30.00"]);
    expect(cells.map((c) => c.change)).toEqual([undefined, undefined, undefined, undefined]);
    const before: BasketSums = { ...prior, A: { ...prior.A, deal: { ...none, carts: 40, spend: 2400 }, regular: { ...none, carts: 40, spend: 2000 } } };
    expect(storeCells(spend, now, before, "in").map((c) => c.change)).toEqual([{ text: "+10.0%", up: true }, { text: "0.0%", up: null }, undefined, undefined]);
    expect(storeCells(spend, now, undefined, "in").map((c) => c.change)).toEqual([undefined, undefined, undefined, undefined]);
    expect(storeCells(spend, now, undefined, "loading")[0].change).toBe("loading");
  });

  it("scales the deal bars to the largest figure of either list, with no bar for no figure", () => {
    const sums = (deal: number, regular: number) => ({ all: { carts: 4, items: 0, spend: 0, small: 0 }, deal: { carts: 2, items: 0, spend: deal * 2, small: 0 }, regular: { carts: 2, items: 0, spend: regular * 2, small: 0 } });
    expect(dealTop(MEASURES[0], { A: sums(50, 40), B: sums(60, 10) } as BasketSums)).toBe(60);
    // The weeks before count too, when they are in.
    expect(dealTop(MEASURES[0], { A: sums(50, 40), B: sums(60, 10) } as BasketSums, { A: sums(70, 40), B: sums(60, 10) } as BasketSums)).toBe(70);
    expect(barHeight(30, 60)).toBe("22px");
    expect(barHeight(null, 60)).toBe("0px");
    expect(barHeight(30, 0)).toBe("0px");
  });

  it("says how many of a list's baskets were on deal, of all of them, to a tenth as the figure strip does", () => {
    const carts = (n: number) => ({ carts: n, items: 0, spend: 0, small: 0 });
    expect(dealShare({ all: carts(220), deal: carts(219), regular: carts(1) })).toMatchObject({ text: "99.5%", deal: 219, total: 220 });
    expect(dealShare({ all: carts(0), deal: carts(0), regular: carts(0) })).toEqual({ share: null, text: "—", deal: 0, total: 0 });
  });

  it("averages over the carts, with a dash where there are none", () => {
    const [deal, , pepsiDeal] = cartGroups(now);
    expect(MEASURES.map((m) => measured(m, deal.sums))).toEqual(["$66.00", "12.0", "10.0%"]);
    expect(MEASURES.map((m) => measured(m, pepsiDeal.sums))).toEqual(["—", "—", "—"]);
  });
});
