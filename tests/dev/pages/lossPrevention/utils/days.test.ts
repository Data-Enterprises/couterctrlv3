import { describe, expect, it } from "vitest";
import {
  dayBars,
  dayFigure,
  groupDayCards,
  groupDayList,
  storeRowsForDay,
  usualForDay,
  weekDaysOf,
} from "@/pages/lossPrevention/dev/utils/days";
import { exceptionTypesOf } from "@/pages/lossPrevention/dev/utils/lines";
import type { CashierDetails } from "@/interfaces";
import type { ExceptionLine } from "@/api/exceptionLines";

const d = (over: Partial<CashierDetails>): CashierDetails => ({
  transaction_count: 1, total_items: 1, amount: -10, qty: 1, avg_item_amount: 0, avg_item_qty: 0, weight: 0,
  sale_type: "Refunded", storeid: 104, store_number: "104", store_name: "104 Oakdale", sale_date: "",
  cashier_count: 1, average_dollars: 0, average_qty: 0, ...over,
});

describe("the group's days", () => {
  it("lists the week's seven days, and the fourteen before them for the usual", () => {
    expect(weekDaysOf("2026-11-23")).toEqual([
      "2026-11-23", "2026-11-24", "2026-11-25", "2026-11-26", "2026-11-27", "2026-11-28", "2026-11-29",
    ]);
    const all = groupDayList("2026-11-23");
    expect(all).toHaveLength(21);
    expect(all[0]).toBe("2026-11-09");
    expect(all[20]).toBe("2026-11-29");
  });

  it("adds a day up across stores for the picked type", () => {
    const rows = [d({ amount: -30 }), d({ store_number: "105", amount: -20 }), d({ sale_type: "Tender", amount: -500 })];
    expect(dayFigure(rows, "all", "amount")).toBe(50);
    expect(dayFigure(undefined, "all", "amount")).toBe(0);
  });

  it("compares a day with the same weekday, averaging only the weeks that have it", () => {
    const byDay = {
      "2026-11-21": [d({ amount: -40 })],
      "2026-11-14": [],
    };
    expect(usualForDay(byDay, "2026-11-28", "all", "amount")).toBe(40);
    expect(usualForDay({}, "2026-11-28", "all", "amount")).toBeNull();
  });

  it("builds the day cards and the whole week against its usual", () => {
    const byDay: Record<string, CashierDetails[]> = { "2026-11-28": [d({ amount: -90 })], "2026-11-21": [d({ amount: -30 })], "2026-11-14": [d({ amount: -30 })] };
    const cards = groupDayCards(byDay, "2026-11-23", "all", "amount", (n) => `$${n}`);
    const sat = cards.days.find((c) => c.iso === "2026-11-28")!;
    expect(sat.value).toBe("$90");
    expect(sat.delta).toBe(200);
    expect(cards.weekValue).toBe("$90");
    expect(cards.weekDelta).toBe(200);
  });

  it("gives one day's store rows a usual that is the same weekday, not half of it when one week is missing", () => {
    const byDay = { "2026-11-28": [d({ amount: -90 })], "2026-11-21": [d({ amount: -30 })] };
    const { week, before } = storeRowsForDay(byDay, "2026-11-28", "all");
    expect(week[0].totals.amount).toBe(90);
    // gradeRows halves this into a usual of 30.
    expect(before[0].totals.amount).toBe(60);
  });

  it("offers the picker's types sorted, without tenders or notes", () => {
    expect(exceptionTypesOf([{ sale_type: "Voided" }, { sale_type: "Tender" }, { sale_type: "Refunded" }, { sale_type: "Description" }]))
      .toEqual(["Refunded", "Voided"]);
  });
});

describe("each day against its weekday", () => {
  it("sets each day against the same weekday in the two weeks before", () => {
    const line = (over: Partial<ExceptionLine>) => ({ sale_type: "Refunded", total_sales: -10, sale_id: "x", qty: -1, ...over }) as ExceptionLine;
    const week = [line({ sale_date: "2026-11-28T00:00:00", total_sales: -500 }), line({ sale_date: "2026-11-28T00:00:00", sale_type: "Voided", total_sales: -40, sale_id: "y" })];
    const usual = [line({ sale_date: "2026-11-21T00:00:00", total_sales: -80 }), line({ sale_date: "2026-11-14T00:00:00", total_sales: -80, sale_id: "z" })];
    const sat = dayBars(week, usual, "2026-11-23", "amount").find((b) => b.key === "2026-11-28")!;
    expect(sat).toMatchObject({ label: "Sat", now: 540, usual: 80 });
  });
});
