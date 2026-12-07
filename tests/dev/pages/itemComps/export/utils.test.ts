import { describe, expect, it } from "vitest";
import { customRows, fileName, itemSheet, storeSheet, upcSheet } from "@/pages/itemComps/dev/export/utils";
import { compPeriods } from "@/pages/itemComps/dev/utils/weeks";
import type { CompItem, LoadState } from "@/pages/itemComps/dev/interfaces";

const sum = (sales: number) => ({ sales, units: sales / 2, costed: 0, cogs: 0 });
const codes = { A: new Set(["1", "3"]), B: new Set(["2"]), shared: 0 };
const lists = { A: "Coke", B: "Pepsi" };
const item: CompItem = { code: "1", name: "COKE", side: "A", sums: { now: sum(30), prior: sum(20), ly: sum(40) } };
const state = (ly: LoadState) => ({ now: "in", prior: "in", ly }) as const;

describe("the export", () => {
  it("lists every UPC, sold or not", () => {
    expect(upcSheet(codes.A).rows).toEqual([["1"], ["3"]]);
    expect(itemSheet([item], codes, lists, { "1": "COKE" }, state("in")).rows.map((r) => [r[0], r[1], r[3]])).toEqual([
      ["Coke", "1", 30],
      ["Coke", "3", 0],
      ["Pepsi", "2", 0],
    ]);
  });

  it("leaves a period that didn't load blank, never 0", () => {
    expect(itemSheet([item], codes, lists, {}, state("in")).rows[0].slice(5)).toEqual([20, 10, 40, 20, 10, 50, -25]);
    expect(itemSheet([item], codes, lists, {}, state("failed")).rows[0].slice(5)).toEqual([20, 10, "", "", 10, 50, ""]);
  });

  it("gives each store its split", () => {
    const side = { A: sum(75), B: sum(25) };
    expect(storeSheet([{ name: "101", lists: { now: side, prior: side, ly: side } }], lists, state("in")).rows).toEqual([["101", 75, 25, 100, 75, 100, 100]]);
  });

  it("builds custom rows from the compared items only", () => {
    const periods = compPeriods("2026-12-05", 4);
    const row = { store: "s", priceType: "REG", posted: 1, paid: 1, vendorId: "", vendorName: "", units: 1, sales: 1, costed: 0, cogs: 0 };
    const weeks = { "2026-12-05": { codes: [], rows: [{ ...row, code: "1" }, { ...row, code: "other" }] } };
    const rows = customRows(weeks, periods, state("in"), codes, lists, {}, { s: "STORE" }, null);
    expect(rows).toMatchObject([{ list: "Coke", store: "STORE", priceType: "Regular", vendor: "No vendor name", week: "2026-12-05" }]);
  });

  it("names files Windows will take", () => {
    expect(fileName("item-comps", "Coke / Diet", "11/08 - 12/05")).toBe("item-comps_coke-diet_11-08---12-05.csv");
  });
});
