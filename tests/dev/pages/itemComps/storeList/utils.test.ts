import { describe, expect, it } from "vitest";
import { sortedStores, stoppedStores } from "@/pages/itemComps/dev/storeList/utils";
import type { StoreSums } from "@/pages/itemComps/dev/interfaces";

const sum = (sales: number) => ({ sales, units: sales, costed: 0, cogs: 0 });
const store = (key: string, a: number, b: number): StoreSums => ({
  key,
  lists: { now: { A: sum(a), B: sum(b) }, prior: { A: sum(0), B: sum(0) } },
});
const stores = [store("even", 50, 50), store("only A", 900, 0), store("mostly A", 90, 10), store("none", 0, 0)];
const labels = Object.fromEntries(stores.map((s) => [s.key, s.key]));
const order = (sort: "share" | "total", filter = "") => sortedStores(stores, labels, filter, sort, "sales").map((s) => s.key);

describe("the store list's order", () => {
  it("puts a store with only one list last by share, but in its place by total", () => {
    expect(order("share")).toEqual(["mostly A", "even", "only A"]);
    expect(order("total")[0]).toBe("only A");
  });

  it("keeps the stores whose name has the filter's text", () => {
    expect(order("total", "MOSTLY")).toEqual(["mostly A"]);
  });

  it("lists the stores that sold the lists only in the weeks before, the biggest then first", () => {
    const gone = (key: string, a: number, b: number): StoreSums => ({ key, lists: { now: { A: sum(0), B: sum(0) }, prior: { A: sum(a), B: sum(b) } } });
    const all = [...stores, gone("small", 10, 0), gone("big", 40, 60)];
    const names = Object.fromEntries(all.map((s) => [s.key, s.key]));
    expect(stoppedStores(all, names, "", "sales").map((s) => s.key)).toEqual(["big", "small"]);
    expect(stoppedStores(all, names, "sma", "sales").map((s) => s.key)).toEqual(["small"]);
    // A store that sells them now isn't stopped, nor one that never sold them.
    expect(sortedStores(all, names, "", "total", "sales").map((s) => s.key)).not.toContain("big");
  });
});
