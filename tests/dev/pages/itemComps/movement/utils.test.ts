import { describe, expect, it } from "vitest";
import { bucketItems, stepsOf } from "@/pages/itemComps/dev/movement/utils";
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
