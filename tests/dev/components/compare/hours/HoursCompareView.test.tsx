import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import HoursCompareView from "@/components-dev/compare/hours/HoursCompareView";
import type { HourCompareRow, HourWords } from "@/components-dev/compare/hours/interfaces";

/*
 * The shared Hours compare: the gap as the headline, what the hours add up to,
 * an hour a row, and the picked hour as a report, opening on the worst hour.
 */

// 104 rings $300 at 5 pm against a usual $50; 117 rings $100 against its usual $100. At 4 pm both ring $100.
const ROWS: HourCompareRow[] = [
  { hour: 16, label: "4p", mine: 100, theirs: 100, mineUsual: 100, theirsUsual: 100, mineTrans: 2, theirsTrans: 2 },
  { hour: 17, label: "5p", mine: 300, theirs: 100, mineUsual: 50, theirsUsual: 100, mineTrans: 3, theirsTrans: 1 },
];
const WORDS: HourWords = { metricName: "Exceptions", usualWord: "usual", better: "less", unit: "money", mineShort: "104", theirsShort: "117" };

const view = (onBack = vi.fn()) =>
  render(
    <HoursCompareView
      rows={ROWS}
      mineName="104 Oakdale"
      theirsName="117 Riverside"
      words={WORDS}
      modeLabels={{ totals: "Totals", share: "Share" }}
      action={<button disabled>Investigate this hour</button>}
      breakdownOf={() => ({ title: "By type", lines: [{ name: "Voided", mine: 250, theirs: 60 }] })}
      footNote="Hours say when the two stores diverge."
      onBack={onBack}
    />,
  );

describe("the shared Hours compare", () => {
  it("heads with who the store is against, adds the day up, and opens the report on the worst hour", () => {
    view();
    expect(screen.getByText("vs 117 Riverside")).toBeTruthy();
    expect(screen.getAllByText("+$200.00").length).toBeGreaterThan(0);
    expect(screen.getByText("1 of 2")).toBeTruthy();
    expect(screen.getByText("5 pm – 6 pm")).toBeTruthy();
    expect(screen.getByText("+500% vs +0% at 117")).toBeTruthy();
    expect(screen.getByText("75.0% vs 50.0%")).toBeTruthy();
    expect(screen.getByText("This hour against 117 Riverside")).toBeTruthy();
    expect(screen.getByText("By type")).toBeTruthy();
    expect((screen.getByText("Investigate this hour") as HTMLButtonElement).disabled).toBe(true);
  });

  it("switches the list to each hour's share of the day, and a click picks the hour", () => {
    view();
    expect(screen.getAllByText("+$200").length).toBeGreaterThan(0);
    // Each row reads as the Types list's: each store against its usual under the hour.
    expect(screen.getByText("Up 500% on its usual · 117 up 0%")).toBeTruthy();
    fireEvent.click(screen.getByText("Share"));
    expect(screen.getByText("+25.0 pts")).toBeTruthy();
    expect(screen.getByText("−25.0 pts")).toBeTruthy();
    fireEvent.click(screen.getByText("4p"));
    expect(screen.getByText("4 pm – 5 pm")).toBeTruthy();
  });

  it("goes back with Back", () => {
    const onBack = vi.fn();
    view(onBack);
    fireEvent.click(screen.getByTitle("Back to all stores"));
    expect(onBack).toHaveBeenCalled();
  });
});
