import { describe, expect, it } from "vitest";
import { buildItemRows, type MarginSourceRow } from "./itemMargins";
import { shiftIso } from "./grading";

const TW = ["2026-11-02", "2026-11-03", "2026-11-04", "2026-11-05", "2026-11-06", "2026-11-07", "2026-11-08"];

const line = (date: string, code: string, sales: number, tax: number): MarginSourceRow => ({
  sale_date: `${date}T00:00:00`,
  product_code: code,
  product_description: `ITEM ${code}`,
  total_sales: sales,
  total_tax: tax,
  qty: 1,
  weight: 0,
  cost: 1,
  case_size: 1,
  cost_fees: 0,
  net_cost: 1,
});

// Two items, the same every day of both weeks, each line carrying $1 of tax.
const week = (dates: string[]) =>
  dates.flatMap((d) => [line(d, "A", 11, 1), line(d, "B", 31, 1)]);

describe("item contribution", () => {
  const rows = buildItemRows(week(TW), week(TW.map((d) => shiftIso(d, -7))), [], {
    lwOf: (d) => shiftIso(d, -7),
    lyOf: (d) => shiftIso(d, -364),
    coverage: { dayCount: 7, lwDayCount: 7, lyDayCount: 0 },
  });
  const a = rows.find((r) => r.productCode === "A")!;

  it("divides by net sales this week, as last week does", () => {
    // A nets $10 of the department's $40 a day: 25%.
    expect(a.tyContributionPct).toBeCloseTo(25);
    expect(a.lwContributionPct).toBeCloseTo(25);
  });
});
