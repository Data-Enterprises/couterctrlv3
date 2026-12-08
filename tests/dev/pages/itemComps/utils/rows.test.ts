import { describe, expect, it } from "vitest";
import { compactRows } from "@/pages/itemComps/dev/utils/rows";
import type { SubDeptMargin } from "@/interfaces";

const day = (over: Partial<SubDeptMargin>) =>
  ({
    storeid: 1185,
    store_number: "484",
    store_name: "Price Less IGA 484",
    product_code: "4900002891",
    product_description: "COKE 12PK",
    price_type: "TPR",
    vendor_id: "12",
    vendor_name: "Clark",
    net_sales: 46.5,
    total_sales: 50,
    qty: 10,
    weight: 0,
    cost: 7.31,
    net_cost: 0,
    case_size: 1,
    price: 8.99,
    avg_unit_price: 4.65,
    ...over,
  }) as SubDeptMargin;

describe("a week's rows", () => {
  it("adds the days of one price together, on net sales", () => {
    const { rows } = compactRows([day({}), day({ qty: 2, net_sales: 9.3 })]);
    expect(rows).toHaveLength(1);
    expect(rows[0].sales).toBeCloseTo(55.8);
    expect(rows[0].units).toBe(12);
    expect(rows[0].cogs).toBeCloseTo(87.72);
  });

  it("keeps two prices, two price types and two shops on one storeid apart", () => {
    const { rows, stores } = compactRows([
      day({}),
      day({ avg_unit_price: 5 }),
      day({ price_type: "REG" }),
      day({ store_number: "485" }),
    ]);
    expect(rows).toHaveLength(4);
    expect(Object.keys(stores)).toEqual(["1185|484", "1185|485"]);
  });

  it("gives a row with no cost no profit, rather than all of it", () => {
    const { rows } = compactRows([day({ cost: 0, net_cost: 0 })]);
    expect(rows[0]).toMatchObject({ costed: 0, cogs: 0, sales: 46.5 });
  });

  it("takes a case's cost with no case size as no cost, but keeps a deal sold under cost", () => {
    const of = (over: Partial<SubDeptMargin>) => compactRows([day(over)]).rows[0];
    expect(of({ cost: 43.86, case_size: 0 })).toMatchObject({ costed: 0, cogs: 0 });
    expect(of({ cost: 43.86, case_size: 6 }).cogs).toBeCloseTo(73.1);
    expect(of({ avg_unit_price: 2.5, net_sales: 25 })).toMatchObject({ costed: 25 });
  });

  it("takes a discount rung on its own line off the item, and never names the item after it", () => {
    const { rows, names } = compactRows([
      day({ product_description: "DC Pepsi", qty: 0, net_sales: -15, cost: 0, price: 0, avg_unit_price: undefined }),
      day({ qty: 10, net_sales: 50, avg_unit_price: 5, cost: 3 }),
    ]);
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({ units: 10, sales: 35, costed: 35, cogs: 30, paid: 5 });
    expect(names).toEqual({ "4900002891": "COKE 12PK" });
  });

  it("splits a day's discount over the prices it sold at, and leaves other days alone", () => {
    const { rows } = compactRows([
      day({ sale_date: "2026-12-01", net_sales: 75, avg_unit_price: 5 }),
      day({ sale_date: "2026-12-01", net_sales: 25, avg_unit_price: 4, cost: 0 }),
      day({ sale_date: "2026-12-01", qty: 0, net_sales: -20, avg_unit_price: undefined }),
      day({ sale_date: "2026-12-02", net_sales: 60, avg_unit_price: 6 }),
    ]);
    expect(rows.map((r) => [r.sales, r.costed])).toEqual([[60, 60], [20, 0], [60, 60]]);
  });

  it("keeps days with a cost apart from days without", () => {
    const { rows } = compactRows([day({ cost: 3 }), day({ cost: 0 })]);
    expect(rows.map((r) => [r.units, r.cogs])).toEqual([[10, 30], [10, 0]]);
  });

  it("takes a weighed return back by the pound", () => {
    const { rows } = compactRows([day({ qty: -1, weight: -2.5, net_sales: -10, cost: 1, avg_unit_price: 10 })]);
    expect(rows[0]).toMatchObject({ units: -2.5, cogs: -2.5, paid: 4 });
  });

  it("reads nulls as nothing and a weighed item by the pound", () => {
    const blank = null as unknown as number;
    const { rows } = compactRows([day({ net_cost: blank, case_size: blank, weight: 2.5, qty: 1, cost: 1 })]);
    expect(rows[0].units).toBe(2.5);
    expect(rows[0].cogs).toBeCloseTo(2.5);
  });

  it("adds up what each item sold in each sub department, leaving a discount's line out", () => {
    const { subs } = compactRows([
      day({ sub_department: 5, sub_department_description: "Soft Drinks " }),
      day({ sub_department: 9, sub_department_description: "Coupons", qty: 0, net_sales: -5 }),
      day({ product_code: "2", sub_department: 7, sub_department_description: "", net_sales: 3 }),
      day({ product_code: "3", sub_department: 0, sub_department_description: undefined, net_sales: 4 }),
    ]);
    expect(subs).toEqual({ "4900002891": { "Soft Drinks": 46.5 }, "2": { "Sub dept 7": 3 }, "3": { "No sub department": 4 } });
  });
});
