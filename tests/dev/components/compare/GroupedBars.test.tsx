import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import GroupedBars from "@/components-dev/compare/GroupedBars";

/*
 * The shared compare chart: a pair of bars per group on one scale, the
 * counterpart's hatched, each with its usual marked; clicking a group picks it.
 */

const groups = [
  { key: "16", label: "4p", mine: { value: 50, usual: 25, tone: "bg-red-500" }, theirs: { value: 100, usual: 100, tone: "bg-brand_navy/30" } },
  { key: "17", label: "5p", mine: { value: 25, usual: null, tone: "bg-brand_navy/30" }, theirs: { value: 0, usual: 10, tone: "bg-brand_navy/30" } },
];

describe("GroupedBars", () => {
  it("draws each pair on one scale, hatches the counterpart, and picks a group on click", () => {
    const onPick = vi.fn();
    render(<GroupedBars groups={groups} picked="16" onPick={onPick} mineName="Glasgow" theirsName="IGA 10" />);
    const four = screen.getByTitle("4p");
    const [mine, theirs] = Array.from(four.children) as HTMLElement[];
    expect(mine.style.height).toBe("50%");
    expect(theirs.style.height).toBe("100%");
    expect(theirs.style.backgroundImage).toContain("repeating-linear-gradient");
    expect(mine.className).toContain("bg-red-500");
    expect(four.className).toContain("outline-brand_navy");
    fireEvent.click(screen.getByTitle("5p"));
    expect(onPick).toHaveBeenCalledWith("17");
    expect(screen.getByText("IGA 10 (right bar, hatched)")).toBeTruthy();
  });
});
