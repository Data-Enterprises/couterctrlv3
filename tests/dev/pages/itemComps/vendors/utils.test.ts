import { describe, expect, it } from "vitest";
import { compactVendors, vendorKey, vendorSums } from "@/pages/itemComps/dev/utils/vendors";
import { slideNames, supplierRows, vendorFigures, vendorMargin, vendorRows } from "@/pages/itemComps/dev/vendors/utils";
import type { RollupRow } from "@/api/rollup";

const row = (key: string, name: string, net_sales: number, over: object = {}) =>
  ({ key, name, storeid: 1, store_number: "001", net_sales, cogs: net_sales / 2, ...over }) as RollupRow;
const clark = { A: new Set([vendorKey("7", "CLARK BEVERAGE")]), B: new Set<string>() };
const names = { A: "Coke", B: "Pepsi" };

describe("vendors", () => {
  it("names each list's slide, by letter when the names won't fit the bar", () => {
    expect(slideNames(names)).toEqual({ A: "Coke's", B: "Pepsi's" });
    expect(slideNames({ A: "Coca-Cola 12 pack cans", B: "Pepsi" })).toEqual({ A: "List A's", B: "List B's" });
  });

  it("puts the small vendors in one row, but never one that supplies a list", () => {
    const many = Array.from({ length: 25 }, (_, i) => row(`${100 + i}`, `Vendor ${i}`, 1000 - i));
    const gone = compactVendors([row("300", "Gone Since", 5000)]);
    const vendors = vendorSums(compactVendors([...many, row("7", "Clark Beverage", 1), row("", "", 2000)]), gone, clark, null);
    const { shown, rest, unnamed } = vendorRows(vendors, false);
    expect(shown).toHaveLength(21);
    expect(shown.at(-1)?.name).toBe("Clark Beverage");
    expect(rest).toHaveLength(5);
    expect(unnamed?.sales).toBe(2000);
    expect(vendorRows(vendors, true).rest).toHaveLength(0);
  });

  it("counts only vendors that deliver direct, and says what it left out", () => {
    const now = compactVendors([row("9", "AWG", 500), row("7", "Clark Beverage", 50), row("", "", 10)]);
    const [direct, coke, pepsi] = vendorFigures(vendorSums(now, compactVendors([row("9", "AWG", 900), row("7", "Clark Beverage", 40)]), clark, null), names, "in");
    expect(direct).toMatchObject({ value: "$50", change: { text: "+25.0%", up: true }, sub: "warehouse $500 and no-vendor $10 not counted" });
    expect(coke).toMatchObject({ label: "Coke's vendors", value: "1 vendor", sub: "Largest: Clark Beverage" });
    expect(pepsi).toMatchObject({ value: "0 vendors", sub: "None deliver it direct" });
  });

  it("adds each list's vendors together, against each other", () => {
    const two = { A: new Set([...clark.A, vendorKey("6", "Valley Coke")]), B: new Set<string>() };
    const now = compactVendors([row("7", "Clark Beverage", 50), row("6", "Valley Coke", 30), row("5", "Frito Lay", 120)]);
    const vendors = vendorSums(now, compactVendors([row("7", "Clark Beverage", 40)]), two, null);
    const rows = supplierRows(vendors, "in");
    expect(rows.map((r) => r.values.A?.text)).toEqual(["$80", "40.0%", "50.0%"]);
    expect(rows.map((r) => r.changes?.A)).toEqual([{ text: "+100.0%", up: true }, { text: "-60.0 pts", up: false }, { text: "0.0 pts", up: null }]);
    expect(rows.every((r) => r.values.B === null && !r.changes?.B)).toBe(true);
    expect(supplierRows(vendors, "loading")[0].changes?.A).toBe("loading");
  });

  it("works a margin out only on the sales with a usable cost", () => {
    const of = (...days: [sales: number, cogs: number][]) => {
      const [vendor] = vendorSums(compactVendors(days.map(([sales, cogs]) => row("7", "Clark", sales, { cogs }))), [], clark, null);
      return vendorMargin(vendor);
    };
    expect([of([100, 70]).text, of([100, 0]).text, of([100, 945]).text]).toEqual(["30.0%", "—", "—"]);
    expect(of([66, 52.8], [34, 0])).toEqual({ text: "20.0%", tip: "On recorded cost, before vendor funding | No usable cost on 34% of sales" });
    expect(of([95, 71.25], [5, 47.25]).text).toBe("25.0%");
  });
});
