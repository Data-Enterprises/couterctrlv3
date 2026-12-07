import { describe, expect, it } from "vitest";
import { bridgeBars, bridgeOf, bridgeScale, bucketItems } from "@/pages/itemComps/dev/movement/utils";
import type { CompItem } from "@/pages/itemComps/dev/interfaces";

const sum = (sales: number) => ({ sales, units: sales, costed: 0, cogs: 0 });
const item = (code: string, now: number, prior: number, ly = 0): CompItem => ({
  code,
  name: code,
  side: "A",
  sums: { now: sum(now), prior: sum(prior), ly: sum(ly) },
});
const items = [item("more", 150, 100), item("less", 60, 100), item("new", 30, 0), item("stopped", 0, 20), item("ly", 0, 0, 9)];

describe("the bridge", () => {
  it("gets from the weeks before to these weeks in four steps", () => {
    const b = bridgeOf(items, "A", "sales");
    expect(b).toEqual({ prior: 220, now: 240, steps: { more: 50, less: -40, new: 30, stopped: -20 } });
    expect(b.prior + Object.values(b.steps).reduce((t, v) => t + v, 0)).toBe(b.now);
  });

  it("keeps every bar inside the chart, each step starting where the last one ended", () => {
    const b = bridgeOf(items, "A", "sales");
    const bars = bridgeBars(b, bridgeScale([b]), 4);
    bars.forEach((x) => {
      expect(x.bottom).toBeGreaterThanOrEqual(0);
      expect(x.bottom + x.height).toBeLessThanOrEqual(100);
    });
    expect(bars[1].bottom).toBeCloseTo(bars[0].bottom + bars[0].height);
  });

  it("draws a list that didn't move", () => {
    const flat = bridgeOf([item("same", 100, 100)], "A", "sales");
    bridgeBars(flat, bridgeScale([flat]), 4).forEach((x) => expect(Number.isFinite(x.height)).toBe(true));
  });

  it("lists a step's items, biggest change first", () => {
    const more = bucketItems([item("small", 11, 10), item("big", 90, 10)], "more", "sales");
    expect(more.map((i) => i.code)).toEqual(["big", "small"]);
  });
});
