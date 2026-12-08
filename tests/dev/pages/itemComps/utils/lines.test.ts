import { describe, expect, it } from "vitest";
import { chartWeeks, endsOf, linePieces, scaleOf } from "@/pages/itemComps/dev/utils/lines";
import { endAmount, tickAmount } from "@/pages/itemComps/dev/utils/format";

const week = (end: string, ...values: (number | null)[]) => ({ days: { start: end, end }, values });

describe("the line chart", () => {
  it("fits its scale to the values, on round numbers, in 5 rules or fewer", () => {
    expect(scaleOf([50800, 57100, 52800, null])).toEqual([50000, 52000, 54000, 56000, 58000]);
    expect(scaleOf([165, 330])).toEqual([150, 200, 250, 300, 350]);
    expect(scaleOf([0.1, 0.3]).length).toBeLessThanOrEqual(5);
    expect(scaleOf([0, 12])[0]).toBe(0);
  });

  it("still has a scale when every week is the same, or there are none", () => {
    for (const values of [[40, 40], [0, 0], [null, null], [-5, -5]]) {
      const scale = scaleOf(values);
      expect(scale.length).toBeGreaterThan(1);
      expect(scale[0]).toBeLessThanOrEqual(values[0] ?? 0);
      expect(scale.every(Number.isFinite)).toBe(true);
    }
  });

  it("breaks a line at a week with no value", () => {
    expect(linePieces([0, 10, null, 10], [0, 10])).toEqual(["12.5,100 37.5,0"]);
  });

  it("pushes the last two figures apart only when they finish close together", () => {
    expect(endsOf([5, 5], [0, 10], 12)).toEqual([44, 56]);
    expect(endsOf([4.9, 5], [0, 10], 12)[0]).toBeGreaterThan(50);
    expect(endsOf([0, 10], [0, 10], 12)).toEqual([100, 0]);
    expect(endsOf([null, 10], [0, 10], 12)).toEqual([null, 0]);
  });

  it("holds the prior weeks' places while they load, and leaves them out if they didn't", () => {
    const weeks = { prior: [week("p", 3, 4)], now: [week("n", 1, 2)] };
    const values = (state: "in" | "loading" | "failed") => chartWeeks(weeks, state).map((w) => w.values);
    expect(values("in")).toEqual([[3, 4], [1, 2]]);
    expect(values("loading")).toEqual([[null, null], [1, 2]]);
    expect(values("failed")).toEqual([[1, 2]]);
  });

  it("never rounds a number on the scale off its line", () => {
    expect([12500, 500, 2.5, 1250000].map((v) => tickAmount(v, "sales"))).toEqual(["$12.5k", "$500", "$2.5", "$1.25M"]);
    expect([56040, 840, 123456].map((v) => endAmount(v, "sales"))).toEqual(["$56.0k", "$840", "$123k"]);
    expect([1240, 12400].map((v) => endAmount(v, "qty"))).toEqual(["1,240", "12.4k"]);
  });
});
