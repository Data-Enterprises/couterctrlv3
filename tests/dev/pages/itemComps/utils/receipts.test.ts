import { describe, expect, it } from "vitest";
import { addLines, basketSums, planOf, receiptLoad, tallyCarts } from "@/pages/itemComps/dev/utils/receipts";
import type { TransactionListItem } from "@/interfaces";
import type { Cart } from "@/pages/itemComps/dev/interfaces";

const codes = { A: new Set(["1"]), B: new Set(["2"]), shared: 0, keeper: "A" as const };
const line = (sale_id: string, product_code: string, over: Partial<TransactionListItem> = {}) =>
  ({
    sale_id,
    storeid: 10,
    store_number: "010",
    product_code,
    product_description: `ITEM ${product_code}`,
    price_type: "REG",
    qty: 1,
    weight: 0,
    total_sales: 5.5,
    total_rounded_tax: 0.5,
    net_sales: 1,
    ...over,
  }) as TransactionListItem;

const tally = (pages: TransactionListItem[][], company = 1, regular = new Map<string, number>()) => {
  const carts = new Map<string, Cart>();
  const names = {};
  pages.forEach((p) => addLines(carts, names, p, codes, () => company, regular));
  const parts = tallyCarts(carts.values(), codes);
  return { parts, names, sums: basketSums(parts) };
};

describe("receipts", () => {
  it("reads a store and a week at a time, each receipt once", () => {
    const plan = planOf(["10-7-1-12-5-2026", "11-7-1-12-5-2026", "10-7-1-12-5-2026", "10-8-1-12-5-2026"], "2026-12-05");
    expect(plan.map((b) => [b.key, b.ids.length])).toEqual([["2026-12-05|10|0", 2], ["2026-12-05|11|0", 1]]);
  });

  it("adds a receipt up across two pages, on sales less tax", () => {
    const { sums } = tally([[line("r", "1", { qty: 2 })], [line("r", "3")]]);
    expect(sums.A.all).toEqual({ carts: 1, items: 3, spend: 10, small: 1 });
  });

  it("keeps each receipt its own cart, so the two lists' carts are told apart", () => {
    const { sums } = tally([[line("r", "1"), line("r", "3"), line("s", "2"), line("t", "1"), line("t", "2")]]);
    expect([sums.A.all.carts, sums.B.all.carts, sums.both]).toEqual([2, 2, 1]);
    expect(sums.A.all.items / sums.A.all.carts).toBe(2);
  });

  it("drops payments and company 20's money orders, and counts a weighed line as one item", () => {
    const lines = [line("r", "1"), line("r", " ", { total_sales: -40 }), line("r", "999", { total_sales: 500 }), line("r", "4", { qty: 0, weight: 2.31 })];
    expect(tally([lines], 20).sums.A.all).toMatchObject({ items: 2, spend: 10 });
    expect(tally([lines], 1).sums.A.all).toMatchObject({ items: 3 });
  });

  it("takes a cart with deal and regular items as a deal cart", () => {
    const { sums } = tally([[line("r", "1"), line("r", "1", { price_type: "TPR" }), line("s", "1"), line("t", "1", { price_type: "COST" })]]);
    expect([sums.A.all.carts, sums.A.deal.carts, sums.A.regular.carts]).toEqual([3, 1, 1]);
  });

  it("takes a deal type that charged the regular price as regular, as Deals does", () => {
    const lines = [line("r", "1", { price_type: "TPR" }), line("s", "1", { price_type: "TPR", total_sales: 3.5 })];
    const { sums } = tally([lines], 1, new Map([["10|010|1", 5]]));
    expect([sums.A.deal.carts, sums.A.regular.carts]).toEqual([1, 1]);
  });

  it("counts carts holding both lists, and what else was in each list's carts", () => {
    const { parts, names, sums } = tally([[line("r", "1"), line("r", "2"), line("r", "3", { qty: 6 }), line("s", "1"), line("s", "3")]]);
    expect(sums.both).toBe(1);
    // Item 2 is in the other list, so it isn't something bought along with this one.
    expect(parts[0].A).toMatchObject({ codes: ["3"], counts: [2] });
    expect(names).toMatchObject({ "3": "ITEM 3" });
  });

  it("says how many receipts are in, and how many didn't load", () => {
    const now = [{ start: "", end: "w1" }, { start: "", end: "w2" }];
    const plan = { w1: [{ key: "a", ids: ["1", "2"] }], w2: [{ key: "b", ids: ["3"] }] };
    expect(receiptLoad(plan, { a: [] }, [], now)).toMatchObject({ weeks: 1, read: 2, total: 3, done: false });
    expect(receiptLoad(plan, { a: [] }, ["b"], now)).toMatchObject({ missing: 1, done: true });
    expect(receiptLoad({ w1: plan.w1 }, {}, [], now)).toMatchObject({ planned: false, done: false });
  });
});
