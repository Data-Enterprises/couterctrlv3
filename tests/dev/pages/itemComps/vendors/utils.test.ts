import { describe, expect, it } from "vitest";
import { compactVendors, vendorFigures, vendorKey, vendorMargin, vendorRows, vendorSums, vsPrior } from "@/pages/itemComps/dev/vendors/utils";
import type { RollupRow } from "@/api/rollup";

const row = (key: string, name: string, net_sales: number, over: object = {}) =>
  ({ key, name, storeid: 1, store_number: "001", net_sales, cogs: net_sales / 2, ...over }) as RollupRow;
const none = { A: new Set<string>(), B: new Set<string>() };
const clark = { A: new Set([vendorKey("7", "CLARK BEVERAGE")]), B: new Set<string>() };
const names = { A: "Coke", B: "Pepsi" };

describe("vendors", () => {
  it("keeps two vendors sharing an id apart, and adds a vendor's days together", () => {
    const rows = compactVendors([row("25", "UTZ Chips", 10), row("25", "MDI MISC", 5), row("25", "UTZ Chips", 10)]);
    expect(vendorSums(rows, [], none, null).map((v) => [v.name, v.sales])).toEqual([["UTZ Chips", 20], ["MDI MISC", 5]]);
  });

  it("leaves out fuel and lottery, and puts every sale with no vendor name in one row", () => {
    const rows = compactVendors([row("1", "Fuel Co", 900, { is_hash: true }), row("", "", 4), row("0", " ", 6)]);
    expect(vendorSums(rows, [], none, null)).toMatchObject([{ name: "No vendor name", kind: "none", sales: 10 }]);
  });

  it("marks the lists a vendor supplies and which one is the warehouse, beside what each sold before", () => {
    const now = compactVendors([row("9", "AWG", 500), row("7", "Clark Beverage", 50)]);
    const before = compactVendors([row("7", "Clark Beverage", 40), row("8", "Gone Since", 30)]);
    expect(vendorSums(now, before, clark, null)).toMatchObject([
      { name: "AWG", kind: "warehouse", prior: 0, lists: [] },
      { name: "Clark Beverage", kind: "direct", prior: 40, lists: ["A"] },
    ]);
  });

  it("puts the small vendors in one row, but never one that supplies a list", () => {
    const many = Array.from({ length: 25 }, (_, i) => row(`${100 + i}`, `Vendor ${i}`, 1000 - i));
    const vendors = vendorSums(compactVendors([...many, row("7", "Clark Beverage", 1), row("", "", 2000)]), [], clark, null);
    const { shown, rest, unnamed } = vendorRows(vendors, false);
    expect(shown).toHaveLength(21);
    expect(shown.at(-1)?.name).toBe("Clark Beverage");
    expect(rest).toHaveLength(5);
    expect(unnamed?.sales).toBe(2000);
    expect(vendorRows(vendors, true).rest).toHaveLength(0);
  });

  it("counts only vendors that deliver direct, and says what it left out", () => {
    const now = compactVendors([row("9", "AWG", 500), row("7", "Clark Beverage", 50), row("", "", 10)]);
    const vendors = vendorSums(now, compactVendors([row("7", "Clark Beverage", 40)]), clark, null);
    const [direct, lists, top] = vendorFigures(vendors, names, true);
    expect(direct).toMatchObject({ value: "$50", sub: "warehouse $500 and no-vendor $10 not counted" });
    expect(lists).toMatchObject({ value: "1 vendor", sub: "$50 | 1 Coke, 0 Pepsi" });
    expect(top).toMatchObject({ value: "Clark Beverage", sub: "$50 | vs prior $40", change: { text: "+25.0%", up: true } });
    expect(vendorFigures(vendors, names, false)[2].change).toBeUndefined();
  });

  it("calls a change that rounds to nothing neither up nor down", () => {
    expect(vsPrior(9999.9, 10000)).toEqual({ text: "0.0%", up: null });
    expect(vsPrior(5, 0)).toBeUndefined();
  });

  it("hides a margin with no cost behind it or one that can't be right", () => {
    const of = (sales: number, cogs: number) => vendorMargin({ sales, cogs }).text;
    expect([of(100, 70), of(100, 0), of(100, 945)]).toEqual(["30.0%", "—", "—"]);
  });
});
