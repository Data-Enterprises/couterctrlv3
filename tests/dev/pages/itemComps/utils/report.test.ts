import { describe, expect, it } from "vitest";
import {
  bothOf,
  bucketItems,
  bucketOf,
  buildReport,
  buildStores,
  marginOf,
  missingCodes,
  shareOfA,
  valueOf,
  weekLoad,
  weekPairs,
} from "@/pages/itemComps/dev/utils/report";
import { compPeriods } from "@/pages/itemComps/dev/utils/weeks";
import type { CompRow, CompWeek } from "@/interfaces/itemComps";
import type { CompItem } from "@/pages/itemComps/dev/interfaces";

const periods = compPeriods("2026-12-05");
const codes = { A: new Set(["a1", "a2", "a3", "a4", "a5"]), B: new Set(["b1"]), shared: 0 };
const all = [...codes.A, ...codes.B];

const row = (code: string, sales: number, over: Partial<CompRow> = {}): CompRow => ({
  code,
  store: "1|001",
  priceType: "REG",
  posted: 1,
  paid: 1,
  vendorId: "",
  vendorName: "",
  units: sales,
  sales,
  costed: sales,
  cogs: sales / 2,
  ...over,
});

const week = (...rows: CompRow[]): CompWeek => ({ codes: all, rows });
const [w1, w2, w3, w4] = periods.now.map((d) => d.end);
const p4 = periods.prior[3].end;

const weeks: Record<string, CompWeek> = {
  [w1]: week(row("a1", 10.1)),
  [w2]: week(row("a1", 20.2), row("other", 999)),
  [w3]: week(row("a2", 5)),
  [w4]: week(row("a3", 7.07), row("b1", 40, { store: "2|002" })),
  [p4]: week(row("a1", 12.34), row("a2", 9.99), row("a4", 3.3), row("b1", 50, { store: "2|002" })),
};
const report = buildReport(weeks, periods, codes, { a1: "COKE" }, null);

describe("the report", () => {
  it("adds its weeks up to its totals, and leaves out items in neither list", () => {
    const cards = report.weeks.now.reduce((t, w) => t + w.sums.A.sales, 0);
    expect(cards).toBeCloseTo(report.lists.now.A.sales, 10);
    expect(weekPairs(report.weeks.prior, "sales").map((w) => w.values.B)).toEqual([0, 0, 0, 50]);
    expect(report.lists.now.A.sales).toBeCloseTo(42.37, 10);
    expect(report.lists.now.B.sales).toBe(40);
  });

  it("puts each item in one bucket, and prior plus the four steps is now, exactly", () => {
    const of = (code: string) => bucketOf(report.items.find((i) => i.code === code)!, "sales");
    expect(["a1", "a2", "a3", "a4"].map(of)).toEqual(["more", "less", "new", "stopped"]);

    const steps = report.items
      .filter((i) => i.side === "A")
      .reduce((t, i) => t + valueOf(i.sums.now, "sales") - valueOf(i.sums.prior, "sales"), 0);
    expect(report.lists.prior.A.sales + steps).toBeCloseTo(report.lists.now.A.sales, 10);
  });

  it("lists a step's items, biggest change first", () => {
    const sum = (sales: number) => ({ sales, units: sales, costed: 0, cogs: 0 });
    const item = (code: string, now: number, prior: number): CompItem => ({ code, name: code, side: "A", sums: { now: sum(now), prior: sum(prior) } });
    const more = bucketItems([item("small", 11, 10), item("big", 90, 10)], "more", "sales");
    expect(more.map((i) => i.code)).toEqual(["big", "small"]);
  });

  it("counts an item that sold the same as neither more nor less", () => {
    const sum = (sales: number) => ({ sales, units: 4, costed: 0, cogs: 0 });
    const item = (now: number, prior: number): CompItem => ({ code: "x", name: "x", side: "A", sums: { now: sum(now), prior: sum(prior) } });
    expect([bucketOf(item(0.1 + 0.2, 0.3), "sales"), bucketOf(item(9, 5), "qty")]).toEqual([null, null]);
    expect([bucketOf(item(5.01, 5), "sales"), bucketOf(item(5, 5.01), "sales")]).toEqual(["more", "less"]);
  });

  it("narrows to one store", () => {
    const one = buildReport(weeks, periods, codes, {}, "2|002");
    expect(one.lists.now.A.sales).toBe(0);
    expect(one.lists.now.B.sales).toBe(40);
    expect(shareOfA(one.lists.now, "sales")).toBeNull();
  });

  it("gives each store its own totals, which add up to the group's", () => {
    const stores = buildStores(weeks, periods, codes);
    expect(stores.map((s) => s.key).sort()).toEqual(["1|001", "2|002"]);
    expect(stores.reduce((t, s) => t + bothOf(s.lists.now, "sales"), 0)).toBeCloseTo(bothOf(report.lists.now, "sales"), 10);
  });

  it("works margin out on the sales that have a cost", () => {
    expect(marginOf({ sales: 100, units: 1, costed: 60, cogs: 45 })).toBe(25);
    expect(marginOf({ sales: 100, units: 1, costed: 0, cogs: 0 })).toBeNull();
  });
});

describe("the load", () => {
  it("counts a period as in only with every one of its weeks", () => {
    const load = weekLoad(weeks, [], periods, all);
    expect(load.state).toEqual({ now: "in", prior: "loading" });
    expect([load.held, load.total]).toEqual([5, 8]);
  });

  it("says which period failed", () => {
    expect(weekLoad(weeks, [periods.prior[0].end], periods, all).state).toEqual({ now: "in", prior: "failed" });
  });

  it("asks a held week only for the codes a swapped-in list adds", () => {
    expect(missingCodes(weeks, periods.now[0], [...all, "c1"])).toEqual(["c1"]);
    expect(missingCodes(weeks, periods.prior[0], ["c1"])).toEqual(["c1"]);
  });
});
