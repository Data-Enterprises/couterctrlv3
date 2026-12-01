import { describe, expect, it } from "vitest";
import { isThisNew, whenDidItHappen, whichExceptions, whoRangIt } from "@/pages/lossPrevention/dev/group/utils/rail";
import { weekdayOf } from "@/pages/lossPrevention/dev/utils/days";
import { barCeiling, byBand, pointsText, widthOf } from "@/pages/lossPrevention/dev/group/utils";
import type { ExceptionLine } from "@/api/exceptionLines";
import type { ShareRow } from "@/pages/lossPrevention/dev/interfaces";

const line = (over: Partial<ExceptionLine>): ExceptionLine => ({
  storeid: 104, store_name: "104 Oakdale", store_number: "104", sale_type: "Refunded",
  sale_date: "2026-11-28T00:00:00", line_number: 1, terminal: 4, total_sales: -10, net_sales: -10,
  sale_id: "x", product_code: "0001", product_description: "Drill kit", price_type: null, qty: -1,
  weight: null, is_discounted: null, is_coupon: null, total_rounded_tax: null, cashier_number: 12,
  cashier_name: "Dana R.", sale_start_time: "165210", sale_end_time: null, ...over,
});

describe("the group rail's questions", () => {
  it("names the weekday", () => {
    expect(weekdayOf("2026-11-28")).toBe("Saturday");
  });

  it("says a rise is new when last week was at its usual, and running when it was already up", () => {
    const flat = [
      line({ sale_id: "a", sale_date: "2026-11-18T00:00:00", total_sales: -100 }),
      line({ sale_id: "b", sale_date: "2026-11-11T00:00:00", total_sales: -100 }),
    ];
    expect(isThisNew(flat, "2026-11-23", "amount", 5)).toEqual({
      answer: "Yes, last week was at its usual",
      sub: "Last week $100 | two weeks ago $100",
    });
    const rising = [
      line({ sale_id: "a", sale_date: "2026-11-18T00:00:00", total_sales: -300 }),
      line({ sale_id: "b", sale_date: "2026-11-11T00:00:00", total_sales: -100 }),
    ];
    expect(isThisNew(rising, "2026-11-23", "amount", 5).answer).toBe("No, last week was already up");
    expect(isThisNew([], "2026-11-23", "amount", 5).answer).toBe("Nothing in the two weeks before");
  });

  it("finds the day furthest over the same weekday's usual", () => {
    const week = [line({ sale_id: "s", sale_date: "2026-11-28T00:00:00", total_sales: -520 })];
    const usual = [line({ sale_id: "u", sale_date: "2026-11-21T00:00:00", total_sales: -40 })];
    expect(whenDidItHappen(week, usual, "2026-11-23", "amount")).toEqual({
      answer: "Mostly Saturday, +$500",
      sub: "1 of 7 days over usual",
    });
    expect(whenDidItHappen([], [], "2026-11-23", "amount").answer).toBe("Level across the week");
  });

  it("names the type furthest over its usual week", () => {
    const week = [line({ sale_type: "Refunded", total_sales: -700 }), line({ sale_type: "Voided", total_sales: -200 })];
    const usual = [line({ sale_type: "Refunded", total_sales: -180 }), line({ sale_type: "Voided", total_sales: -20 })];
    expect(whichExceptions(week, usual, "amount")).toEqual({ answer: "Refunded, +$610", sub: "Voided +$190" });
  });

  it("names the cashier with the biggest part of the week and their lane", () => {
    const week = [
      line({ sale_id: "1", cashier_name: "Dana R.", cashier_number: 12, terminal: 4, total_sales: -60 }),
      line({ sale_id: "2", cashier_name: "Marcus T.", cashier_number: 7, terminal: 2, total_sales: -40 }),
    ];
    expect(whoRangIt(week, "amount")).toEqual({ answer: "Dana R., 60% of the week", sub: "Mostly on Lane 4" });
    expect(whoRangIt([], "amount").answer).toBe("No cashier recorded");
  });
});

describe("the share list's helpers", () => {
  const r = (key: string, share: number, usualShare: number, band: ShareRow["band"], change = share - usualShare): ShareRow =>
    ({ key, label: key, share, usualShare, change, worth: 0, band });

  it("scales the bars to the next ten percent over the largest share", () => {
    expect(barCeiling([r("a", 25, 11, "larger"), r("b", 8, 9, "smaller")])).toBe(30);
    expect(barCeiling([r("a", 3, 4, "smaller")])).toBe(10);
    expect(widthOf(15, 30)).toBe("50%");
    expect(widthOf(45, 30)).toBe("100%");
  });

  it("orders a larger share first, then steady, then smaller, biggest move first", () => {
    const rows = byBand([r("s", 9, 10, "smaller"), r("big", 25, 11, "larger"), r("l", 14, 12, "larger"), r("st", 5, 5, "steady")]);
    expect(rows.map((x) => x.key)).toEqual(["big", "l", "st", "s"]);
  });

  it("writes a change in points", () => {
    expect(pointsText(13.76)).toBe("+13.8 pts");
    expect(pointsText(-1.24)).toBe("−1.2 pts");
  });
});
