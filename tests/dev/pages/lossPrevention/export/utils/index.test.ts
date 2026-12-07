import { describe, expect, it } from "vitest";
import { customTable, gradedTable } from "@/pages/lossPrevention/dev/export/utils";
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

describe("customTable", () => {
  it("counts a receipt once however many lines it has, and finds the biggest receipt", () => {
    const week = [line({}), line({ line_number: 2, total_sales: 30 }), line({ sale_id: "b", total_sales: 25 })];
    const t = customTable(week, new Set(["cashier"]), new Set(["trans", "qty", "amount", "avgTicket", "biggest"]));
    expect(t.rows).toEqual([{ cashier: "Dana R.", trans: "2", qty: "3", amount: "65", avgTicket: "32.5", biggest: "40" }]);
  });

  it("never lets a refund cancel a void in one total", () => {
    const week = [line({ total_sales: 50 }), line({ sale_id: "b", sale_type: "Refunded", total_sales: -50 })];
    expect(customTable(week, new Set(["lane"]), new Set(["amount"])).rows[0].amount).toBe("100");
  });

  it("keeps two cashiers who share a name apart", () => {
    const week = [line({}), line({ sale_id: "b", cashier_number: 99 })];
    expect(customTable(week, new Set(["cashier"]), new Set(["trans"])).rows).toHaveLength(2);
  });

  it("runs days and hours in order, and a line with no time last", () => {
    const week = [
      line({ sale_start_time: null, total_sales: 900 }),
      line({ sale_id: "b", sale_start_time: "210000", total_sales: 500 }),
      line({ sale_id: "c", sale_start_time: "90000" }),
    ];
    expect(customTable(week, new Set(["hour"]), new Set(["trans"])).rows.map((r) => r.hour)).toEqual(["9 am – 10 am", "9 pm – 10 pm", "No time"]);
  });

  it("is empty until something is picked, and one total row with figures alone", () => {
    expect(customTable([line({})], new Set(), new Set())).toEqual({ columns: [], rows: [] });
    expect(customTable([line({}), line({ sale_id: "b" })], new Set(), new Set(["trans"])).rows).toEqual([{ trans: "2" }]);
  });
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
