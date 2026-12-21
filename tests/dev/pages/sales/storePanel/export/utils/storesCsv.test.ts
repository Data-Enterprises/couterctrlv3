import { describe, expect, it } from "vitest";
import { hoursVsCsv, storesCsv, subDeptsVsCsv, topItemsVsCsv } from "@/pages/sales/dev/storePanel/export/utils/storesCsv";
import type { TopItemRow } from "@/api/topItems";
import type { HourlySale, SubSale } from "@/interfaces";
import type { ComparisonRow } from "@/pages/sales/dev/utils/storeComparison";

/* The lists that set stores against each other: a gap is the open store less the other. */

const pair = { mine: "Oakdale", theirs: "Elm" };
const lines = (csv: string) => csv.split("\n").map((l) => l.trim());

const store = (id: number, name: string, ty: number, lw: number | null) =>
  ({
    storeid: id, storeNumber: String(id), storeName: name, storeNumbersForId: [String(id)],
    ty, lw: lw ?? 0, ly: 0, hasLW: lw !== null, hasLY: false,
  }) as unknown as ComparisonRow;

describe("storesCsv", () => {
  const rows = [store(1, "Pine", 50, 40), store(2, "Oakdale", 100, 90), store(3, "Elm", 130, null)];

  it("puts the open store first, then the ones it is furthest behind", () => {
    const [, mine, ...others] = lines(storesCsv(rows, { storeid: 2, storeNumber: "2" }, false));
    expect(mine).toBe("Oakdale,100.00,90.00,,,,");
    expect(others).toEqual(["Elm,130.00,,,-30.00,,", "Pine,50.00,40.00,,50.00,50.00,"]);
  });

  it("refuses a search the open store is not in", () => {
    expect(() => storesCsv(rows, { storeid: 9, storeNumber: "9" }, false)).toThrow();
  });
});

const sub = (id: number, name: string, net: number) =>
  ({ sale_date: "2026-11-23", sub_department: id, sub_department_description: name, net_sales: net, total_sales: net, total_tax: 0, qty: 10, weight: 0 }) as unknown as SubSale;

describe("the two stores' lists", () => {
  it("pairs sub depts on their name, whatever each store numbers them", () => {
    const csv = subDeptsVsCsv(
      {
        mineTw: [sub(5, "Meat", 80), sub(7, "Floral", 20)], mineLw: [sub(5, "Meat", 70)], mineLy: [],
        theirsTw: [sub(8, "Meat", 100)], theirsLw: [sub(8, "Meat", 60)], theirsLy: [],
      },
      pair,
    );
    const [head, meat, floral] = lines(csv);
    expect(head).toContain("Oakdale Net Sales,Elm Net Sales,Gap");
    expect(meat).toMatch(/^Meat,80\.00,100\.00,-20\.00,10\.00,/);
    expect(meat).toMatch(/Both$/);
    expect(floral).toMatch(/^Floral,20\.00,,,,/);
    expect(floral).toMatch(/Oakdale$/);
  });

  it("sets each hour side by side", () => {
    const hour = (net: number, trans: number) =>
      [{ sale_date: "2026-11-23", hour: 9, net_sales: net, total_sales: net, total_tax: 0, qty: 1, transactions: trans }] as unknown as HourlySale[];
    const [, nine] = lines(hoursVsCsv({ tw: hour(60, 4), lw: [], ly: [] }, { tw: hour(50, 3), lw: [], ly: [] }, pair));
    expect(nine).toContain("60.00,50.00,10.00");
    expect(nine).toMatch(/,4,3$/);
  });

  it("leaves the other side blank for an item in one top 200 only", () => {
    const item = (code: string, sales: number) =>
      ({ product_code: code, product_description: `Item ${code}`, sub_department_description: "Grocery", total_sales: sales, qty: 4, weight: 0 }) as unknown as TopItemRow;
    const [, both, mineOnly] = lines(topItemsVsCsv([item("1", 60), item("2", 10)], [item("1", 50)], pair));
    expect(both).toMatch(/^1,Item 1,Grocery,60\.00,50\.00,10\.00/);
    expect(both).toMatch(/Both$/);
    expect(mineOnly).toMatch(/^2,Item 2,Grocery,10\.00,,,/);
    expect(mineOnly).toMatch(/Oakdale$/);
  });
});
