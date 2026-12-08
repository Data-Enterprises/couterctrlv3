import { describe, expect, it } from "vitest";
import { combined, compactVendors, supplierWeeks, vendorKey, vendorMoves, vendorSums } from "@/pages/itemComps/dev/utils/vendors";
import type { RollupRow } from "@/api/rollup";
import type { LoadState } from "@/pages/itemComps/dev/interfaces";

const row = (key: string, name: string, net_sales: number, over: object = {}) =>
  ({ key, name, storeid: 1, store_number: "001", net_sales, cogs: net_sales / 2, ...over }) as RollupRow;
const none = { A: new Set<string>(), B: new Set<string>() };
const clark = { A: new Set([vendorKey("7", "CLARK BEVERAGE")]), B: new Set<string>() };

describe("vendor totals", () => {
  it("keeps two vendors sharing an id apart, and adds a vendor's days together", () => {
    const rows = compactVendors([row("25", "UTZ Chips", 10), row("25", "MDI MISC", 5), row("25", "UTZ Chips", 10)]);
    expect(vendorSums(rows, [], none, null).map((v) => [v.name, v.sales])).toEqual([["UTZ Chips", 20], ["MDI MISC", 5]]);
  });

  it("leaves out fuel and lottery, and puts every sale with no vendor name in one row", () => {
    const rows = compactVendors([row("1", "Fuel Co", 900, { is_hash: true }), row("", "", 4), row("0", " ", 6)]);
    expect(vendorSums(rows, [], none, null)).toMatchObject([{ name: "No vendor name", kind: "none", sales: 10 }]);
  });

  it("takes a sale with no vendor id as having no vendor, whatever name it came under", () => {
    const rows = compactVendors([row("", "Zesty Foods", 4), row("000", "Zesty Foods", 6)]);
    expect(vendorSums(rows, [], none, null)).toMatchObject([{ name: "No vendor name", kind: "none", sales: 10 }]);
  });

  it("finds what a vendor sold before its store renamed it, but never another store's vendor", () => {
    const now = compactVendors([row("7", "Clark Beverage Group", 50)]);
    const before = compactVendors([row("7", "Clark Beverage", 40), row("7", "Utz Chips", 30, { storeid: 2 })]);
    expect(vendorSums(now, before, none, null)).toMatchObject([
      { name: "Clark Beverage Group", sales: 50, prior: { sales: 40 } },
      { name: "Utz Chips", sales: 0, prior: { sales: 30 } },
    ]);
  });

  it("marks the lists a vendor supplies and which one is the warehouse, and keeps one that has stopped since", () => {
    const now = compactVendors([row("9", "AWG", 500), row("7", "Clark Beverage", 50)]);
    const before = compactVendors([row("7", "Clark Beverage", 40), row("8", "Gone Since", 30)]);
    expect(vendorSums(now, before, clark, null)).toMatchObject([
      { name: "AWG", kind: "warehouse", prior: { sales: 0 }, lists: [] },
      { name: "Clark Beverage", kind: "direct", prior: { sales: 40, cogs: 20 }, lists: ["A"] },
      { name: "Gone Since", sales: 0, prior: { sales: 30 } },
    ]);
  });

  it("gives what each list's vendors sold by week in both periods, at the store picked, a renamed one included", () => {
    const days = (end: string) => ({ start: end, end });
    const weeks = {
      w1: compactVendors([row("7", "Clark Beverage", 50), row("5", "Frito Lay", 9)]),
      w2: compactVendors([row("7", "Clark Beverage", 20), row("7", "Clark Beverage", 5, { storeid: 2 })]),
      p1: compactVendors([row("7", "Clark Bev", 30), row("5", "Frito Lay", 9)]),
    };
    const vendors = vendorSums([...weeks.w1, ...weeks.w2], weeks.p1, clark, null);
    const of = (store: string | null) => {
      const { now, prior } = supplierWeeks(weeks, { now: [days("w1"), days("w2")], prior: [days("p1")] }, vendors, store);
      return [...prior, ...now].map((w) => [w.values.A, w.values.B]);
    };
    expect(of(null)).toEqual([[30, 0], [50, 0], [25, 0]]);
    expect(of("1|001")).toEqual([[30, 0], [50, 0], [20, 0]]);
  });

  it("gives a vendor's change in sales, in its share of everyone's, and in margin", () => {
    const now = compactVendors([row("7", "Clark Beverage", 60), row("5", "Frito Lay", 40), row("6", "New Here", 100)]);
    const before = compactVendors([row("7", "Clark Beverage", 50, { cogs: 30 }), row("8", "Gone Since", 50)]);
    const vendors = vendorSums(now, before, clark, null);
    const moves = (name: string, prior: LoadState = "in") => vendorMoves(vendors.find((v) => v.name === name)!, combined(vendors), prior);
    // 50 of 100 before, with the vendor that stopped counted, and 60 of 200 now.
    expect(moves("Clark Beverage")).toEqual({ sales: { text: "+20.0%", up: true }, share: { text: "-20.0 pts", up: false }, margin: { text: "+10.0 pts", up: true } });
    expect(moves("New Here")).toEqual({ sales: undefined, share: undefined, margin: undefined });
    expect(moves("Clark Beverage", "loading").share).toBe("loading");
    expect(moves("Clark Beverage", "failed").share).toBeUndefined();
  });
});
