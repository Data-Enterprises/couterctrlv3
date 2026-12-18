import { describe, expect, it } from "vitest";
import { render } from "@testing-library/react";
import PerfDayChart from "@/components-dev/mobile/perf/PerfDayChart";
import { DOWN_COLOR, UP_COLOR } from "@/components-dev/mobile/perf/perfColors";

const rgb = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return `rgb(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255})`;
};

const days = [
  { iso: "2026-11-23", label: "Mon", ty: 12, ly: 8 },
  { iso: "2026-11-24", label: "Tue", ty: 5, ly: 9 },
];

/** Each day's this-week column colour, in order. */
const dayColours = (higherIsWorse?: boolean) => {
  const { container } = render(
    <PerfDayChart
      days={days}
      selected={null}
      onToggle={() => {}}
      higherIsWorse={higherIsWorse}
    />,
  );
  return [...container.querySelectorAll("button")].map(
    (b) => b.querySelector<HTMLElement>("span[style]")?.style.background ?? "",
  );
};

describe("PerfDayChart colour", () => {
  it("colours a day above its baseline green by default", () => {
    expect(dayColours()).toEqual([rgb(UP_COLOR), rgb(DOWN_COLOR)]);
  });

  it("colours a day above its baseline red where more is worse", () => {
    expect(dayColours(true)).toEqual([rgb(DOWN_COLOR), rgb(UP_COLOR)]);
  });
});
