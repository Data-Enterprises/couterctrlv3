import { describe, expect, it } from "vitest";
import { compactVendors, supplierRows, supplierWeeks, vendorFigures, vendorKey, vendorMargin, vendorRows, vendorSums, vsPrior } from "@/pages/itemComps/dev/vendors/utils";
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
    const [direct, coke, pepsi] = vendorFigures(vendorSums(now, [], clark, null), names);
    expect(direct).toMatchObject({ value: "$50", sub: "warehouse $500 and no-vendor $10 not counted" });
    expect(coke).toMatchObject({ label: "Coke's vendors", value: "1 vendor", sub: "Largest: Clark Beverage" });
    expect(pepsi).toMatchObject({ value: "0 vendors", sub: "None deliver it direct" });
  });

  it("adds each list's vendors together, against each other", () => {
    const two = { A: new Set([...clark.A, vendorKey("6", "Valley Coke")]), B: new Set<string>() };
    const now = compactVendors([row("7", "Clark Beverage", 50), row("6", "Valley Coke", 30), row("5", "Frito Lay", 120)]);
    const vendors = vendorSums(now, compactVendors([row("7", "Clark Beverage", 40)]), two, null);
    const values = (priorIn: boolean) => supplierRows(vendors, priorIn).map((r) => r.values.A?.text);
    expect(values(true)).toEqual(["$80", "+100.0%", "40.0%", "50.0%"]);
    expect(values(false)[1]).toBeUndefined();
    expect(supplierRows(vendors, true).every((r) => r.values.B === null)).toBe(true);
  });

  it("gives what each list's vendors sold by week, at the store picked", () => {
    const days = (end: string) => ({ start: end, end });
    const weeks = {
      w1: compactVendors([row("7", "Clark Beverage", 50), row("5", "Frito Lay", 9)]),
      w2: compactVendors([row("7", "Clark Beverage", 20), row("7", "Clark Beverage", 5, { storeid: 2 })]),
    };
    const vendors = vendorSums([...weeks.w1, ...weeks.w2], [], clark, null);
    const of = (store: string | null) => supplierWeeks(weeks, [days("w1"), days("w2")], vendors, store).map((w) => [w.values.A, w.values.B]);
    expect(of(null)).toEqual([[50, 0], [25, 0]]);
    expect(of("1|001")).toEqual([[50, 0], [20, 0]]);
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
