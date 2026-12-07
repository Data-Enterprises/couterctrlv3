import { describe, expect, it } from "vitest";
import { formatRate, groupSales, rateOf, salesOver, usualSales } from "@/pages/lossPrevention/dev/utils/rates";

/*
 * The exception rate: dollars against net sales, units against units sold,
 * from the sales read's per-store, per-day rows.
 */

const totals = (amount: number, qty: number) => ({ trans: 1, lineCount: 1, qty, amount, avgTicket: amount });

describe("the exception rate", () => {
  const byStore = groupSales([
    { storeid: 104, store_number: "104", sale_date: "2026-11-23T00:00:00", net_sales: 100000, qty: 40000 },
    { storeid: 104, store_number: "104", sale_date: "2026-11-24", net_sales: 50000, qty: 20000 },
    { storeid: 117, store_number: "117", sale_date: "2026-11-23", net_sales: 9000, qty: 3000 },
  ]);
  const sales = { key: "k", byStore };

  it("groups the sales read by store and day", () => {
    expect(byStore["104|104"]["2026-11-23"]).toEqual({ net: 100000, qty: 40000 });
    expect(salesOver(sales, "104|104", ["2026-11-23", "2026-11-24"])).toEqual({ net: 150000, qty: 60000 });
    expect(salesOver(sales, "999|999", ["2026-11-23"])).toEqual({ net: 0, qty: 0 });
  });

  it("is dollars as a percent of net sales on Amount, units per 1,000 sold on Qty", () => {
    const s = { net: 150000, qty: 60000 };
    expect(rateOf(totals(1770, 0), s, "amount")).toBeCloseTo(1.18);
    expect(rateOf(totals(0, 252), s, "qty")).toBeCloseTo(4.2);
    expect(formatRate(1.18, "amount")).toBe("1.18%");
    expect(formatRate(4.2, "qty")).toBe("4.2 per 1k");
  });

  it("has no rate without sales, and halves two weeks into a usual week", () => {
    expect(rateOf(totals(100, 5), { net: 0, qty: 0 }, "amount")).toBeNull();
    expect(formatRate(null, "amount")).toBe("—");
    expect(usualSales({ net: 300000, qty: 120000 })).toEqual({ net: 150000, qty: 60000 });
  });
});
