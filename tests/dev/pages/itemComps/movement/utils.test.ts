import { describe, expect, it } from "vitest";
import { bucketItems, columnShare, shortAmount, stepsOf } from "@/pages/itemComps/dev/movement/utils";
import type { CompItem } from "@/pages/itemComps/dev/interfaces";

const sum = (sales: number) => ({ sales, units: sales, costed: 0, cogs: 0 });
const item = (code: string, now: number, prior: number): CompItem => ({
  code,
  name: code,
  side: "A",
  sums: { now: sum(now), prior: sum(prior) },
});
const items = [item("more", 150, 100), item("less", 60, 100), item("new", 30, 0), item("stopped", 0, 20), item("none", 0, 0)];

describe("what moved", () => {
  it("puts a list's whole change into four steps", () => {
    const steps = stepsOf(items, "A", "sales");
    expect(steps).toEqual({ more: 50, less: -40, new: 30, stopped: -20 });
    expect(Object.values(steps).reduce((t, v) => t + v, 0)).toBe(240 - 220);
    expect(stepsOf(items, "B", "sales")).toEqual({ more: 0, less: 0, new: 0, stopped: 0 });
  });

  it("lists a step's items, biggest change first", () => {
    const more = bucketItems([item("small", 11, 10), item("big", 90, 10)], "more", "sales");
    expect(more.map((i) => i.code)).toEqual(["big", "small"]);
  });
});

describe("the week chart", () => {
  it("draws every week from zero, against the biggest of either list", () => {
    expect([columnShare(52000, 52000), columnShare(13000, 52000)]).toEqual([1, 0.25]);
  });

  it("draws no column for a week with no sales or more returned than sold", () => {
    expect([columnShare(0, 52000), columnShare(0, 0), columnShare(-20, 100)]).toEqual([0, 0, 0]);
  });

  it("shortens the figure on a column", () => {
    expect([52300, 9960, 2540, 999.7, 900, 0, 1240000].map((v) => shortAmount(v, "sales"))).toEqual(["$52k", "$10k", "$2.5k", "$1k", "$900", "$0", "$1.2M"]);
    expect([shortAmount(2500, "qty"), shortAmount(-1500, "sales")]).toEqual(["2.5k", "-$1.5k"]);
  });
});
