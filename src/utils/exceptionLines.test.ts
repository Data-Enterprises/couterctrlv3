import { describe, expect, it } from "vitest";
import {
  cashierKeyOf,
  cashierLabelOf,
  clockOfLine,
  dayOfLine,
  hourOfLine,
  hourRangeLabel,
  isExceptionLine,
  laneKeyOf,
  laneLabel,
  saleNumberOf,
} from "@/utils/exceptionLines";

describe("exception line helpers", () => {
  it("counts refunds and voids, not tenders, notes or sales", () => {
    expect(isExceptionLine({ sale_type: "Refunded" })).toBe(true);
    expect(isExceptionLine({ sale_type: "No Sale" })).toBe(true);
    expect(isExceptionLine({ sale_type: "Tender" })).toBe(false);
    expect(isExceptionLine({ sale_type: "Description" })).toBe(false);
    expect(isExceptionLine({ sale_type: "Sale" })).toBe(false);
  });

  it("reads the hour from the register's clock digits, with or without the leading zero", () => {
    expect(hourOfLine({ sale_start_time: "93045" })).toBe(9);
    expect(hourOfLine({ sale_start_time: "173012" })).toBe(17);
    expect(hourOfLine({ sale_start_time: "17:30:12" })).toBe(17);
    expect(hourOfLine({ sale_start_time: null })).toBeNull();
    expect(hourOfLine({ sale_start_time: "7" })).toBeNull();
  });

  it("shows the time as a person reads it", () => {
    expect(clockOfLine({ sale_start_time: "93045" })).toBe("9:30 am");
    expect(clockOfLine({ sale_start_time: "165210" })).toBe("4:52 pm");
    expect(clockOfLine({ sale_start_time: "001500" })).toBe("12:15 am");
  });

  it("names an hour as its range", () => {
    expect(hourRangeLabel(17)).toBe("5 pm – 6 pm");
    expect(hourRangeLabel(11)).toBe("11 am – 12 pm");
    expect(hourRangeLabel(23)).toBe("11 pm – 12 am");
  });

  it("keys lanes on the terminal and labels them, even with no terminal", () => {
    expect(laneKeyOf({ terminal: 4 })).toBe("4");
    expect(laneKeyOf({ terminal: " 12 " })).toBe("12");
    expect(laneLabel("4")).toBe("Lane 4");
    expect(laneLabel("")).toBe("Lane —");
  });

  it("names a cashier by name, or by number when the register has no name", () => {
    expect(cashierKeyOf({ cashier_number: 12 })).toBe("12");
    expect(cashierLabelOf({ cashier_number: 12, cashier_name: " Dana R. " })).toBe("Dana R.");
    expect(cashierLabelOf({ cashier_number: 12, cashier_name: null })).toBe("Cashier 12");
  });

  it("reads the day and the sale number", () => {
    expect(dayOfLine({ sale_date: "2026-11-28T00:00:00" })).toBe("2026-11-28");
    expect(saleNumberOf("104-88213-4-11-28-2026")).toBe("88213");
    expect(saleNumberOf("odd")).toBe("odd");
  });
});
