import { describe, expect, it } from "vitest";
import { weekReadouts } from "@/pages/itemComps/dev/utils/readouts";

const sum = (sales: number, units: number) => ({ sales, units, costed: 0, cogs: 0 });
const weeks = [
  { days: { start: "2026-11-22", end: "2026-11-28" }, sums: { A: sum(100, 50), B: sum(0, 0) } },
  { days: { start: "2026-11-29", end: "2026-12-05" }, sums: { A: sum(150, 60), B: sum(50, 40) } },
];
const rows = (metric: "sales" | "qty", end: string) =>
  Object.fromEntries(weekReadouts(weeks, metric)[end].rows.map((r) => [r.label, r.values.map((v) => v.text)]));

describe("a week's readout", () => {
  it("has both lists' figures and the change on the week before", () => {
    expect(rows("sales", "2026-12-05")).toEqual({
      "Net sales": ["$150", "$50"],
      Units: ["60", "40"],
      "Avg price": ["$2.50", "$1.25"],
      "Share of both lists": ["75.0%", "25.0%"],
      "Vs week before": ["+50.0%", "—"],
    });
  });

  it("works the share and the change out on units when those are shown", () => {
    const read = rows("qty", "2026-12-05");
    expect([read["Share of both lists"], read["Vs week before"]]).toEqual([["60.0%", "40.0%"], ["+20.0%", "—"]]);
  });

  it("has a dash where there is no week before, or no units to price", () => {
    const read = rows("sales", "2026-11-28");
    expect([read["Vs week before"], read["Avg price"]]).toEqual([["—", "—"], ["$2.00", "—"]]);
  });
});
