import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import DayCardStrip from "@/components-dev/DayCardStrip";

/*
 * The day cards: four rows by default (the whole day name over the date), or
 * three when the page asks for the short day on the date's line, with the
 * week card showing its range alone.
 */

const days = [
  { iso: "2026-11-16", value: "$275", delta: -6.8 },
  { iso: "2026-11-17", value: "$652", delta: 220.52 },
];

describe("DayCardStrip", () => {
  it("names the whole day above the date by default", () => {
    render(<DayCardStrip days={days} weekValue="$3.6K" weekDelta={55.12} selected="" onSelect={() => {}} />);
    expect(screen.getByText("Monday")).toBeTruthy();
    expect(screen.getByText("11/16")).toBeTruthy();
  });

  it("puts the short day on the date's line when asked", () => {
    render(<DayCardStrip days={days} weekValue="$3.6K" weekDelta={55.12} selected="" onSelect={() => {}} dayOnDateLine />);
    expect(screen.getByText("Mon 11/16")).toBeTruthy();
    expect(screen.queryByText("Monday")).toBeNull();
    expect(screen.getByText("$275")).toBeTruthy();
    // The week card shows its range alone.
    expect(screen.queryByText("All Week")).toBeNull();
    expect(screen.getByText("11/16 – 11/17")).toBeTruthy();
  });
});
