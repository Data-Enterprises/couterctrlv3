import { describe, expect, it } from "vitest";
import { gradedTable } from "@/pages/lossPrevention/dev/export/utils";
import { groupBySubject } from "@/pages/lossPrevention/dev/utils/lines";
import { gradeRows, gradeTypeRows } from "@/pages/lossPrevention/dev/utils/signals";
import type { ExceptionLine } from "@/api/exceptionLines";

/* The export's tables add up the way the page does, so a file and the screen never disagree. */

const line = (over: Partial<ExceptionLine>): ExceptionLine => ({
  storeid: 104, store_name: "104", store_number: "104", sale_type: "Voided", sale_date: "2026-11-28T00:00:00",
  line_number: 1, terminal: 4, total_sales: 10, net_sales: 10, sale_id: "a", product_code: "1",
  product_description: "Milk", price_type: null, qty: 1, weight: null, is_discounted: null, is_coupon: null,
  total_rounded_tax: null, cashier_number: 12, cashier_name: "Dana R.", sale_start_time: "165210", sale_end_time: null, ...over,
});

describe("gradedTable", () => {
  it("says a No Sale is graded on qty even while the page grades on amount", () => {
    const week = [line({}), line({ sale_id: "b", sale_type: "No Sale", total_sales: 0 })];
    const usual = [line({ sale_id: "u", sale_date: "2026-11-21T00:00:00" }), line({ sale_id: "v", sale_type: "No Sale", total_sales: 0 })];
    const t = gradedTable("type", gradeTypeRows(groupBySubject(week, "type"), groupBySubject(usual, "type"), "amount", 5), "amount");
    const on = Object.fromEntries(t.rows.map((r) => [r[0], r[t.head.indexOf("Graded on")]]));
    expect(on).toEqual({ Voided: "Amount", "No Sale": "Qty" });
  });

  it("runs the hours through the day rather than worst first, and every row fills every column", () => {
    const week = [line({ sale_start_time: "210000", total_sales: 500 }), line({ sale_id: "c", sale_start_time: "90000" })];
    const t = gradedTable("hour", gradeRows(groupBySubject(week, "hour"), [], "amount", 5), "amount");
    expect(t.rows.map((r) => r[0])).toEqual(["9 am – 10 am", "9 pm – 10 pm"]);
    t.rows.forEach((r) => expect(r).toHaveLength(t.head.length));
  });
});
