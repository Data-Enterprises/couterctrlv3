import { describe, expect, it } from "vitest";
import { hourGates, hourLineSays, hourRange, hoursSummary, hourTone, hourValues, worstHour } from "@/components-dev/compare/hours/utils";
import type { HourCompareRow, HourWords } from "@/components-dev/compare/hours/interfaces";

const ROWS: HourCompareRow[] = [
  { hour: 16, label: "4p", mine: 100, theirs: 100, mineUsual: 100, theirsUsual: 100, mineTrans: 2, theirsTrans: 2 },
  { hour: 17, label: "5p", mine: 300, theirs: 100, mineUsual: 50, theirsUsual: 100, mineTrans: 3, theirsTrans: 1 },
];
const LP: HourWords = { metricName: "Exceptions", usualWord: "usual", better: "less", unit: "money", mineShort: "104", theirsShort: "117" };

describe("the hours compare helpers", () => {
  it("tones an hour by how far it is on the page's bad side", () => {
    expect(hourTone({ mine: 300, theirs: 100, mineUsual: null, theirsUsual: null }, "less")).toBe("critical");
    expect(hourTone({ mine: 110, theirs: 100, mineUsual: null, theirsUsual: null }, "less")).toBe("watch");
    // Sales: fewer sales is the bad side.
    expect(hourTone({ mine: 300, theirs: 100, mineUsual: null, theirsUsual: null }, "more")).toBe("healthy");
    expect(hourTone({ mine: 0, theirs: 0, mineUsual: null, theirsUsual: null }, "less")).toBe("none");
  });

  it("opens on the worst hour, and reads hours as spans", () => {
    expect(worstHour(ROWS, hourValues(ROWS, "totals"), "less")).toBe(17);
    expect(worstHour(ROWS, hourValues(ROWS, "totals"), "more")).toBe(16);
    expect(hourRange(23)).toBe("11 pm – 12 am");
    expect(hourLineSays(ROWS[1], LP)).toBe("Up 500% on its usual · 117 up 0%");
    expect(hourLineSays({ ...ROWS[1], mine: 0, theirs: 0 }, LP)).toBe("Neither store rang");
  });

  it("adds the day up and checks the picked hour", () => {
    expect(hoursSummary(ROWS, LP).map((c) => c.value)).toEqual(["+$200.00", "1 of 2", "5p | +$200", "+167%"]);
    const share = hourValues(ROWS, "share")[1];
    expect(hourGates(ROWS[1], share, LP).map((g) => [g.value, g.state])).toEqual([
      ["+$200.00", "fail"],
      ["+500% vs +0% at 117", "fail"],
      ["75.0% vs 50.0%", "fail"],
    ]);
  });
});
