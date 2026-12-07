import { describe, expect, it } from "vitest";
import { compactVendors, vendorKey, vendorMargin, vendorSums } from "@/pages/itemComps/dev/vendors/utils";
import type { RollupRow } from "@/api/rollup";

const row = (key: string, name: string, net_sales: number, over: object = {}) =>
  ({ key, name, storeid: 1, store_number: "001", net_sales, cogs: net_sales / 2, ...over }) as RollupRow;
const none = { A: new Set<string>(), B: new Set<string>() };

describe("vendors", () => {
  it("keeps two vendors sharing an id apart, and adds a vendor's days together", () => {
    const rows = compactVendors([row("25", "UTZ Chips", 10), row("25", "MDI MISC", 5), row("25", "UTZ Chips", 10)]);
    expect(vendorSums(rows, none, null, false).map((v) => [v.name, v.sales])).toEqual([["UTZ Chips", 20], ["MDI MISC", 5]]);
  });

  it("leaves out fuel and lottery, and puts every sale with no vendor name in one row", () => {
    const rows = compactVendors([row("1", "Fuel Co", 900, { is_hash: true }), row("", "", 4), row("0", " ", 6)]);
    expect(vendorSums(rows, none, null, false)).toMatchObject([{ name: "No vendor name", sales: 10 }]);
  });

  it("marks the lists a vendor supplies, and can leave the warehouse out", () => {
    const rows = compactVendors([row("9", "AWG", 500), row("7", "Clark Beverage", 50)]);
    const sums = vendorSums(rows, { A: new Set([vendorKey("7", "CLARK BEVERAGE")]), B: new Set() }, null, true);
    expect(sums).toMatchObject([{ name: "Clark Beverage", lists: ["A"] }]);
  });

  it("hides a margin with no cost behind it or one that can't be right", () => {
    const of = (sales: number, cogs: number) => vendorMargin({ key: "", name: "", sales, cogs, lists: [] }).text;
    expect([of(100, 70), of(100, 0), of(100, 945)]).toEqual(["30.0%", "—", "—"]);
  });
});
