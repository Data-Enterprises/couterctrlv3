import { describe, expect, it } from "vitest";
import { render } from "@testing-library/react";
import PerfDelta from "@/components-dev/mobile/perf/PerfDelta";
import { DOWN_COLOR, UP_COLOR } from "@/components-dev/mobile/perf/perfColors";

const rgb = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return `rgb(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255})`;
};

/** The change figure's colour. */
const colourOf = (ui: React.ReactElement) =>
  render(ui).container.querySelector<HTMLElement>("span")?.style.color ?? "";

describe("PerfDelta colour", () => {
  it("reads a rise green and a fall red by default", () => {
    expect(colourOf(<PerfDelta ty={110} ly={100} />)).toBe(rgb(UP_COLOR));
    expect(colourOf(<PerfDelta ty={90} ly={100} />)).toBe(rgb(DOWN_COLOR));
  });

  it("reads a rise red and a fall green where more is worse", () => {
    expect(colourOf(<PerfDelta ty={110} ly={100} higherIsWorse />)).toBe(
      rgb(DOWN_COLOR),
    );
    expect(colourOf(<PerfDelta ty={90} ly={100} higherIsWorse />)).toBe(
      rgb(UP_COLOR),
    );
  });

  it("stays uncoloured with no change", () => {
    expect(colourOf(<PerfDelta ty={100} ly={100} higherIsWorse />)).toBe("");
  });
});
