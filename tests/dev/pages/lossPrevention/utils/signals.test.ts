import { describe, expect, it } from "vitest";
import {
  breakdownTiles,
  findingHeadline,
  gradeCounts,
  gradeLines,
  gradeOf,
  gradeRows,
  gradeTypeRows,
  metricFor,
  pctChange,
  percentile,
  shareRows,
  storeKeyOf,
  storeTotalsOf,
  transactionFlags,
} from "@/pages/lossPrevention/dev/utils/signals";
import { groupBySubject, totalsOf } from "@/pages/lossPrevention/dev/utils/lines";
import type { ExceptionLine } from "@/api/exceptionLines";
import type { CashierDetails } from "@/interfaces";

const line = (over: Partial<ExceptionLine>): ExceptionLine => ({
  storeid: 104,
  store_name: "104 Oakdale",
  store_number: "104",
  sale_type: "Refunded",
  sale_date: "2026-11-28T00:00:00",
  line_number: 1,
  terminal: 4,
  total_sales: -10,
  net_sales: -10,
  sale_id: "104-1-4-11-28-2026",
  product_code: "0001",
  product_description: "Drill kit",
  price_type: null,
  qty: -1,
  weight: null,
  is_discounted: null,
  is_coupon: null,
  total_rounded_tax: null,
  cashier_number: 12,
  cashier_name: "Dana R.",
  sale_start_time: "165210",
  sale_end_time: null,
  ...over,
});

const totals = (trans: number, amount: number) => ({
  trans, lineCount: trans, qty: trans, amount, avgTicket: trans ? amount / trans : 0,
});

describe("the grade rule, up is bad", () => {
  it("is Crit over the threshold, Watch for any rise, OK flat or down, ungraded with no usual", () => {
    expect(gradeOf(6, 5)).toBe("critical");
    expect(gradeOf(5, 5)).toBe("watch");
    expect(gradeOf(0.1, 5)).toBe("watch");
    expect(gradeOf(0, 5)).toBe("healthy");
    expect(gradeOf(-30, 5)).toBe("healthy");
    expect(gradeOf(null, 5)).toBe("ungraded");
  });

  it("measures the change against the usual, and has none without one", () => {
    expect(pctChange(150, 100)).toBe(50);
    expect(pctChange(5, 0)).toBeNull();
  });
});

describe("graded rows", () => {
  it("grade each row against the two weeks before, worst first, the new ones last", () => {
    const week = [
      { key: "a", label: "A", totals: totals(5, 100) },
      { key: "b", label: "B", totals: totals(5, 300) },
      { key: "c", label: "C", totals: totals(5, 50) },
    ];
    const before = [
      { key: "a", label: "A", totals: totals(10, 200) }, // usual 100: level
      { key: "b", label: "B", totals: totals(10, 200) }, // usual 100: +200%
    ];
    const rows = gradeRows(week, before, "amount", 5);
    expect(rows.map((r) => [r.key, r.grade])).toEqual([
      ["b", "critical"],
      ["a", "healthy"],
      ["c", "ungraded"],
    ]);
    expect(rows[0].pct).toBe(200);
    expect(gradeCounts(rows)).toEqual({ critical: 1, watch: 0, healthy: 1, ungraded: 1 });
  });

  it("grade each type on its own measure: No Sale on qty, the rest on dollars", () => {
    const qtyOnly = (key: string, qty: number) => ({ key, label: key, totals: { trans: qty, lineCount: qty, qty, amount: 0, avgTicket: 0 } });
    const rows = gradeTypeRows(
      [{ key: "Voided", label: "Voided", totals: totals(10, 300) }, qtyOnly("No Sale", 30)],
      [{ key: "Voided", label: "Voided", totals: totals(20, 400) }, qtyOnly("No Sale", 40)],
      "amount",
      5,
    );
    // Voided: $300 against a usual $200. No Sale: 30 against a usual 20, graded though it has no dollars.
    expect(rows.map((r) => [r.key, r.pct])).toEqual([
      ["Voided", 50],
      ["No Sale", 50],
    ]);
    expect(rows.every((r) => r.grade === "critical")).toBe(true);
  });

  it("measure No Sale on qty, since it has no dollars, and every other type on the page's metric", () => {
    expect(metricFor("No Sale", "amount")).toBe("qty");
    expect(metricFor("Voided", "amount")).toBe("amount");
    expect(metricFor("all", "amount")).toBe("amount");
  });

  it("grade on qty when the metric is qty, as No Sale is", () => {
    const rows = gradeRows(
      [{ key: "a", label: "A", totals: totals(12, 10) }],
      [{ key: "a", label: "A", totals: totals(20, 400) }],
      "qty",
      5,
    );
    expect(rows[0].pct).toBe(20);
    expect(rows[0].grade).toBe("critical");
  });

  it("grade a whole store's lines as one row", () => {
    const s = gradeLines("104", "104 Oakdale", [line({ total_sales: -30 })], [line({ total_sales: -20 })], "amount", 5);
    expect(s.pct).toBe(200);
    expect(s.grade).toBe("critical");
    expect(gradeLines("x", "X", [line({})], [], "amount", 5).grade).toBe("ungraded");
  });
});

describe("the Where it breaks down tiles", () => {
  const week = [
    line({ sale_id: "s1", terminal: 4, total_sales: -40 }),
    line({ sale_id: "s2", terminal: 4, total_sales: -40 }),
    line({ sale_id: "s3", terminal: 4, total_sales: -40 }),
    line({ sale_id: "s4", terminal: 2, total_sales: -40 }),
  ];
  const signal = gradeRows(groupBySubject(week, "cashier"), [{ key: "12", label: "Dana R.", totals: totals(2, 40) }], "amount", 5)[0];

  it("flag a cashier who rang more often, bigger, and mostly on one lane", () => {
    const tiles = breakdownTiles(signal, week, "cashier", 5);
    expect(tiles.map((t) => [t.label, t.fails])).toEqual([
      ["More often", true],
      ["Bigger", true],
      ["In one place", true],
    ]);
    expect(tiles[0].value).toBe("4 against 1");
    expect(tiles[2].value).toBe("75% on Lane 4");
    expect(findingHeadline(tiles)).toBe("It stands out.");
  });

  it("ask a lane or an hour whether one cashier explains it", () => {
    expect(breakdownTiles(signal, week, "lane", 5)[2]).toMatchObject({ label: "One cashier", value: "100% Dana R.", fails: true });
  });

  it("flag nothing when there is no usual week", () => {
    const fresh = { ...signal, usual: null, pct: null, grade: "ungraded" as const };
    expect(breakdownTiles(fresh, week, "cashier", 5).some((t) => t.fails)).toBe(false);
    expect(findingHeadline(breakdownTiles(fresh, week, "cashier", 5))).toBe("In line with usual.");
  });
});

describe("transaction flags", () => {
  it("flag a big one, one outside usual hours, and the same item again", () => {
    const usual = Array.from({ length: 6 }, (_, i) =>
      line({ sale_id: `u${i}`, total_sales: -(10 + i), sale_start_time: "120000", product_code: `u${i}` }),
    );
    const week = [
      line({ sale_id: "big", total_sales: -186, sale_start_time: "120000", product_code: "a" }),
      line({ sale_id: "late", total_sales: -5, sale_start_time: "224100", product_code: "b" }),
      line({ sale_id: "r1", total_sales: -9, sale_start_time: "120000", product_code: "kit" }),
      line({ sale_id: "r2", total_sales: -9, sale_start_time: "120000", product_code: "kit" }),
      line({ sale_id: "fine", total_sales: -11, sale_start_time: "120000", product_code: "c" }),
    ];
    const flags = transactionFlags(week, usual);
    expect(flags.get("big")).toEqual(["big"]);
    expect(flags.get("late")).toEqual(["offHours"]);
    expect(flags.get("r1")).toEqual(["sameItem"]);
    expect(flags.get("r2")).toEqual(["sameItem"]);
    expect(flags.has("fine")).toBe(false);
  });

  it("call nothing big without enough usual transactions to compare with", () => {
    const flags = transactionFlags([line({ sale_id: "x", total_sales: -999 })], [line({ sale_id: "u", total_sales: -1 })]);
    expect(flags.get("x")).toBeUndefined();
  });

  it("use the nearest-rank percentile", () => {
    expect(percentile([1, 2, 3, 4, 5, 6, 7, 8, 9, 10], 0.95)).toBe(10);
    expect(percentile([], 0.95)).toBe(0);
  });
});

describe("share of group exceptions", () => {
  it("compare each store's share this week with the share it usually takes", () => {
    const rows = shareRows([
      { key: "a", label: "A", ty: 250, usual: 100 },
      { key: "b", label: "B", ty: 750, usual: 900 },
    ]);
    expect(rows[0]).toMatchObject({ share: 25, usualShare: 10, change: 15, worth: 150, band: "larger" });
    expect(rows[1]).toMatchObject({ share: 75, usualShare: 90, band: "smaller" });
  });

  it("call a move under half a point steady", () => {
    const rows = shareRows([
      { key: "a", label: "A", ty: 503, usual: 500 },
      { key: "b", label: "B", ty: 497, usual: 500 },
    ]);
    expect(rows.map((r) => r.band)).toEqual(["steady", "steady"]);
  });
});

describe("store totals for the type picker", () => {
  const d = (over: Partial<CashierDetails>): CashierDetails => ({
    transaction_count: 1, total_items: 1, amount: -10, qty: 1, avg_item_amount: 0, avg_item_qty: 0, weight: 0,
    sale_type: "Refunded", storeid: 104, store_number: "104", store_name: "104 Oakdale", sale_date: "",
    cashier_count: 1, average_dollars: 0, average_qty: 0, ...over,
  });

  it("add every exception type for All, leave out tenders, and keep two numbers on one id apart", () => {
    const rows = storeTotalsOf(
      [
        d({ sale_type: "Refunded", transaction_count: 3, amount: -30 }),
        d({ sale_type: "Voided", transaction_count: 2, amount: -20 }),
        d({ sale_type: "Tender", transaction_count: 9, amount: -900 }),
        d({ store_number: "105", store_name: "105 Lakeside", transaction_count: 1, amount: -5 }),
      ],
      "all",
    );
    const oak = rows.find((r) => r.key === storeKeyOf({ storeid: 104, store_number: "104" }))!;
    expect(oak.totals).toMatchObject({ trans: 5, amount: 50, avgTicket: 10 });
    expect(rows).toHaveLength(2);
  });

  it("count one type when one is picked", () => {
    const rows = storeTotalsOf([d({ sale_type: "Refunded", amount: -30 }), d({ sale_type: "Voided", amount: -20 })], "Voided");
    expect(rows[0].totals.amount).toBe(20);
  });

  it("match the store figures to the line figures", () => {
    expect(totalsOf([line({ sale_id: "a", total_sales: -10 })]).trans).toBe(1);
  });
});
