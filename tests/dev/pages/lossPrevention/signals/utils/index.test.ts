import { describe, expect, it } from "vitest";
import { dayBars, findingSentence, itemRows, shareBars, SLIDES, TYPE_BAR_FILL, COLUMN_FILL, typeBars } from "@/pages/lossPrevention/dev/signals/utils";
import { gradeOf, pctChange } from "@/pages/lossPrevention/dev/utils/signals";
import type { ExceptionLine } from "@/api/exceptionLines";
import type { BreakdownTile } from "@/pages/lossPrevention/dev/interfaces";

const line = (over: Partial<ExceptionLine>): ExceptionLine => ({
  storeid: 104, store_name: "104 Oakdale", store_number: "104", sale_type: "Refunded",
  sale_date: "2026-11-28T00:00:00", line_number: 1, terminal: 4, total_sales: -10, net_sales: -10,
  sale_id: "x", product_code: "0001", product_description: "Drill kit", price_type: null, qty: -1,
  weight: null, is_discounted: null, is_coupon: null, total_rounded_tax: null, cashier_number: 12,
  cashier_name: "Dana R.", sale_start_time: "165210", sale_end_time: null, ...over,
});

describe("the Cashiers, Lanes and Hours carousels", () => {
  it("run in Steve's order, with Cashiers and Lanes both on the Hours tab", () => {
    expect(SLIDES.cashier).toEqual(["types", "day", "hour", "lanes", "items"]);
    expect(SLIDES.lane).toEqual(["types", "day", "hour", "cashiers", "items"]);
    expect(SLIDES.hour).toEqual(["types", "day", "cashiers", "lanes", "items"]);
  });

  it("say in one sentence what the flagged tiles found", () => {
    const t = (id: BreakdownTile["id"], fails: boolean, value = ""): BreakdownTile => ({ id, label: id, value, fails });
    expect(findingSentence([t("often", true), t("bigger", true), t("place", true, "79% on Lane 4")])).toBe(
      "More often than usual, bigger than usual and mostly on Lane 4.",
    );
    expect(findingSentence([t("often", false), t("bigger", false), t("cashier", true, "74% Dana R.")])).toBe("Mostly Dana R.");
    expect(findingSentence([t("often", false), t("bigger", false), t("place", false)])).toBe("In line with its usual week.");
  });

  it("compare each type, and each day with the same weekday, against the usual", () => {
    const week = [line({ total_sales: -500 }), line({ sale_type: "Voided", total_sales: -40 })];
    const usual = [line({ sale_date: "2026-11-21T00:00:00", total_sales: -80 }), line({ sale_date: "2026-11-14T00:00:00", total_sales: -80 })];
    expect(typeBars(week, usual, "amount")[0]).toMatchObject({ label: "Refunded", now: 500, usual: 80 });
    const sat = dayBars(week, usual, "2026-11-23", "amount").find((b) => b.key === "2026-11-28")!;
    expect(sat).toMatchObject({ label: "Sat", now: 540, usual: 80 });
  });

  it("split the lines by lane against the usual weeks' split", () => {
    const week = [line({ terminal: 4 }), line({ terminal: 4 }), line({ terminal: 4 }), line({ terminal: 2 })];
    const usual = [line({ terminal: 2 }), line({ terminal: 2 }), line({ terminal: 4 })];
    const rows = shareBars(week, usual, "lane");
    expect(rows[0]).toMatchObject({ label: "Lane 4", share: 75 });
    expect(Math.round(rows[0].usualShare)).toBe(33);
  });

  it("list the items with their usual quantity, marking the ones new to these exceptions", () => {
    const week = [line({ product_code: "kit", qty: -3, total_sales: -387 }), line({ product_code: "gloves", product_description: "Gloves", qty: -2, total_sales: -24 })];
    const usual = [line({ product_code: "gloves", product_description: "Gloves", qty: -2 })];
    const items = itemRows(week, usual);
    expect(items[0]).toMatchObject({ upc: "kit", qty: 3, total: 387, usualQty: 0, isNew: true, type: "Refunded" });
    expect(items[1]).toMatchObject({ label: "Gloves", usualQty: 1, isNew: false });
  });

  it("colour the Types bars and the day and hour columns by their grade, as the rows are graded", () => {
    // $272 against a usual $180 is over a 5% threshold: red, though it has not doubled.
    expect(TYPE_BAR_FILL[gradeOf(pctChange(272, 180), 5)]).toBe("bg-red-500");
    expect(TYPE_BAR_FILL[gradeOf(pctChange(103, 100), 5)]).toBe("bg-amber-400");
    expect(TYPE_BAR_FILL[gradeOf(pctChange(90, 100), 5)]).toBe("bg-brand_navy");
    // The By day and By hour columns follow the same grade, pale navy when not up.
    expect(COLUMN_FILL[gradeOf(pctChange(947, 82), 5)]).toBe("bg-red-500");
    expect(COLUMN_FILL[gradeOf(pctChange(90, 100), 5)]).toBe("bg-brand_navy/30");
  });

  it("show No Sale on the Types slide in qty, beside the others' dollars", () => {
    const week = [
      line({ sale_id: "v", sale_type: "Voided", total_sales: 50, qty: 2 }),
      line({ sale_id: "n1", sale_type: "No Sale", total_sales: 0, qty: 1 }),
      line({ sale_id: "n2", sale_type: "No Sale", total_sales: 0, qty: 1 }),
    ];
    const usual = [line({ sale_id: "u", sale_type: "No Sale", total_sales: 0, qty: 1 })];
    const bars = typeBars(week, usual, "amount");
    expect(bars.find((b) => b.key === "Voided")).toEqual({ key: "Voided", label: "Voided", now: 50, usual: 0 });
    expect(bars.find((b) => b.key === "No Sale")).toEqual({ key: "No Sale", label: "No Sale", now: 2, usual: 0.5, unit: "qty" });
  });
});
