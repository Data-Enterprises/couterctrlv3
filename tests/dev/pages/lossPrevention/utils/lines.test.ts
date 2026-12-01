import { describe, expect, it } from "vitest";
import {
  ALL_TYPES,
  exceptionRowsOf,
  groupByDay,
  groupByItem,
  groupBySubject,
  groupByType,
  totalsOf,
  usualOf,
} from "@/pages/lossPrevention/dev/utils/lines";
import type { ExceptionLine } from "@/api/exceptionLines";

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

describe("Loss Prevention's line grouping", () => {
  it("counts only exceptions, and only the picked type unless all", () => {
    const rows = [
      line({ sale_type: "Refunded" }),
      line({ sale_type: "Voided" }),
      line({ sale_type: "Tender" }),
    ];
    expect(exceptionRowsOf(rows, ALL_TYPES)).toHaveLength(2);
    expect(exceptionRowsOf(rows, "Voided")).toHaveLength(1);
  });

  it("adds a set of lines up: transactions, lines, quantity, dollars and the average transaction", () => {
    const t = totalsOf([
      line({ sale_id: "a", total_sales: -30, qty: -2 }),
      line({ sale_id: "a", total_sales: -10, qty: -1 }),
      line({ sale_id: "b", total_sales: -20, qty: -1 }),
    ]);
    expect(t).toEqual({ trans: 2, lineCount: 3, qty: 4, amount: 60, avgTicket: 30 });
  });

  it("nets a void's mixed-sign lines before taking the size", () => {
    expect(totalsOf([line({ total_sales: -12 }), line({ total_sales: 2 })]).amount).toBe(10);
  });

  it("adds each type's dollars, so a refund never cancels a void", () => {
    expect(
      totalsOf([
        line({ sale_id: "a", sale_type: "Voided", total_sales: 214.47 }),
        line({ sale_id: "b", sale_type: "Refunded", total_sales: -5.99 }),
      ]).amount,
    ).toBeCloseTo(220.46);
  });

  it("turns two weeks into a usual week, keeping the average transaction", () => {
    expect(usualOf({ trans: 8, lineCount: 10, qty: 12, amount: 200, avgTicket: 25 }, 2)).toEqual({
      trans: 4, lineCount: 5, qty: 6, amount: 100, avgTicket: 25,
    });
  });

  it("groups by cashier, lane and hour, biggest dollars first, with readable labels", () => {
    const rows = [
      line({ cashier_number: 12, cashier_name: "Dana R.", terminal: 4, sale_start_time: "165210", total_sales: -50 }),
      line({ cashier_number: 7, cashier_name: "Marcus T.", terminal: 2, sale_start_time: "093000", total_sales: -20 }),
    ];
    expect(groupBySubject(rows, "cashier").map((g) => g.label)).toEqual(["Dana R.", "Marcus T."]);
    expect(groupBySubject(rows, "lane").map((g) => g.label)).toEqual(["Lane 4", "Lane 2"]);
    expect(groupBySubject(rows, "hour").map((g) => g.label)).toEqual(["4 pm – 5 pm", "9 am – 10 am"]);
  });

  it("puts lines with no time in their own hour group", () => {
    expect(groupBySubject([line({ sale_start_time: null })], "hour")[0].label).toBe("No time");
  });

  it("groups by day in date order, by type, and by item", () => {
    const rows = [
      line({ sale_date: "2026-11-28T00:00:00", sale_type: "Refunded", product_code: "0001", total_sales: -5 }),
      line({ sale_date: "2026-11-23T00:00:00", sale_type: "Voided", product_code: null, product_description: "Gloves", total_sales: -9 }),
    ];
    expect(groupByDay(rows).map((g) => g.key)).toEqual(["2026-11-23", "2026-11-28"]);
    expect(groupByType(rows).map((g) => g.key)).toEqual(["Voided", "Refunded"]);
    expect(groupByItem(rows).map((g) => g.label)).toEqual(["Gloves", "Drill kit"]);
  });
});
