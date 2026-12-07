import { describe, expect, it } from "vitest";
import { compPeriods, rangeLabel, spanOf } from "@/pages/itemComps/dev/utils/weeks";

describe("the report's weeks", () => {
  it("covers 4 weeks to the week ending and the 4 before", () => {
    const p = compPeriods("2026-12-05");
    expect(p.now.map((w) => w.end)).toEqual(["2026-11-14", "2026-11-21", "2026-11-28", "2026-12-05"]);
    expect(spanOf(p.now)).toEqual({ start: "2026-11-08", end: "2026-12-05" });
    // No day is missed or counted twice between the two, across the clock change.
    expect(spanOf(p.prior)).toEqual({ start: "2026-10-11", end: "2026-11-07" });
  });

  it("labels a range by month and day", () => {
    expect(rangeLabel({ start: "2026-11-08", end: "2026-12-05" })).toBe("11/08 - 12/05");
  });
});
