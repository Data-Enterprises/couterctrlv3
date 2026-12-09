import { describe, expect, it } from "vitest";
import { figuresOf } from "@/pages/itemComps/dev/report/utils";
import type { LoadState } from "@/pages/itemComps/dev/interfaces";

const sum = (sales: number, cogs: number) => ({ sales, units: sales, costed: cogs ? sales : 0, cogs });
const names = { A: "Coke", B: "Pepsi" };
const margin = (prior: LoadState, costBefore = 60) => {
  const lists = { now: { A: sum(100, 70), B: sum(100, 60) }, prior: { A: sum(100, costBefore), B: sum(100, 62) } };
  return figuresOf(lists, { state: { now: "in", prior }, held: 8, total: 8 }, "sales", names)[4];
};

describe("the margin on top", () => {
  it("has each list's change in points, in its own colour", () => {
    expect(margin("in")).toMatchObject({
      value: "30.0% | 40.0%",
      changes: [{ text: "-10.0 pts", up: false }, { text: "+2.0 pts", up: true }],
      sub: "vs prior",
      tip: "Coke | Pepsi, on recorded cost | No vendor funding on record",
    });
  });

  it("leaves a list out of the change when it had no cost before", () => {
    expect(margin("in", 0).changes).toEqual([undefined, { text: "+2.0 pts", up: true }]);
  });

  it("says so until the prior weeks are in", () => {
    expect([margin("loading"), margin("failed")].map((f) => [f.changes, f.sub])).toEqual([[undefined, "Prior loading"], [undefined, "Prior didn't load"]]);
  });
});
