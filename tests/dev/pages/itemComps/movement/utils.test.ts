import { describe, expect, it } from "vitest";
import { bridgeOf, bucketItems, CHART, chartOf, shortAmount, stepWidth } from "@/pages/itemComps/dev/movement/utils";
import type { CompItem } from "@/pages/itemComps/dev/interfaces";

const sum = (sales: number) => ({ sales, units: sales, costed: 0, cogs: 0 });
const item = (code: string, now: number, prior: number): CompItem => ({
  code,
  name: code,
  side: "A",
  sums: { now: sum(now), prior: sum(prior) },
});
const items = [item("more", 150, 100), item("less", 60, 100), item("new", 30, 0), item("stopped", 0, 20), item("none", 0, 0)];

describe("the bridge", () => {
  it("gets from the weeks before to these weeks in four steps", () => {
    const b = bridgeOf(items, "A", "sales");
    expect(b).toEqual({ prior: 220, now: 240, steps: { more: 50, less: -40, new: 30, stopped: -20 } });
    expect(b.prior + Object.values(b.steps).reduce((t, v) => t + v, 0)).toBe(b.now);
  });

  it("draws both lists' steps on one scale, the biggest filling its half", () => {
    const b = bridgeOf(items, "A", "sales");
    const other = bridgeOf([{ ...item("b", 200, 100), side: "B" }], "B", "sales");
    expect(stepWidth(100, [b, other])).toBe(100);
    expect(stepWidth(b.steps.less, [b, other])).toBe(40);
    expect(stepWidth(0, [bridgeOf([], "A", "sales")])).toBe(0);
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

  it("shortens an axis figure", () => {
    expect([shortAmount(24000, "sales"), shortAmount(2500, "qty"), shortAmount(900, "sales")]).toEqual(["$24k", "2.5k", "$900"]);
  });
});
