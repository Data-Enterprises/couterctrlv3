import { describe, expect, it } from "vitest";
import { bucketItems, CHART, chartOf, shortAmount, stepsOf } from "@/pages/itemComps/dev/movement/utils";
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
  const inside = (y: number) => y >= CHART.top && y <= CHART.bottom;

  it("puts both lists on one scale, with a higher week higher up", () => {
    const plot = chartOf({ A: [22900, 24300, 23450, 23550], B: [17100, 16700, 15550, 16450] });
    expect([...plot.y.A, ...plot.y.B].every(inside)).toBe(true);
    expect(plot.y.A[1]).toBeLessThan(plot.y.A[0]);
    expect(plot.ticks.map((t) => t.value)).toContain(20000);
  });

  it("keeps the two names apart when the lists end level, and draws a week with no sales", () => {
    const plot = chartOf({ A: [10, 10], B: [10, 10] });
    expect(Math.abs(plot.ends.A - plot.ends.B)).toBeGreaterThanOrEqual(30);
    expect(chartOf({ A: [0, 0], B: [0, 0] }).y.A.every(inside)).toBe(true);
  });

  it("marks round figures, and keeps the names off the dates", () => {
    const plot = chartOf({ A: [15400, 55900, 38900, 18872], B: [7100, 12400, 11600, 7788] });
    expect(plot.ticks.map((t) => t.value)).toEqual([20000, 40000, 60000]);
    expect(plot.ends.B).toBeLessThanOrEqual(CHART.bottom - 10);
    expect(plot.ends.B - plot.ends.A).toBeGreaterThanOrEqual(30);
  });

  it("shortens an axis figure", () => {
    expect([shortAmount(24000, "sales"), shortAmount(2500, "qty"), shortAmount(900, "sales")]).toEqual(["$24k", "2.5k", "$900"]);
  });
});
