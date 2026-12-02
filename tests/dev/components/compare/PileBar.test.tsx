import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import PileBar from "@/components-dev/compare/PileBar";
import OnlyOneStoreNote from "@/components-dev/compare/OnlyOneStoreNote";

/*
 * The comparison head's pile bar, each part sized by its share and readable at
 * its smallest, and the note naming what only one store has.
 */

describe("PileBar", () => {
  it("sizes each part by its share, keeps a readable minimum, and lets the last part take the rest", () => {
    render(
      <PileBar
        helpAnchor="piles"
        segments={[
          { key: "behind", label: "$900 behind", share: 0.9, minPct: 12, tone: "bg-red-500 text-custom-white" },
          { key: "small", label: "$10", share: 0.01, minPct: 10, tone: "bg-brand_navy/25 text-content" },
          { key: "ahead", label: "$100 ahead", share: 0, minPct: 0, tone: "bg-emerald-500 text-custom-white", grow: true },
        ]}
      />,
    );
    expect((screen.getByText("$900 behind").parentElement as HTMLElement).style.width).toBe("90%");
    expect((screen.getByText("$10").parentElement as HTMLElement).style.width).toBe("10%");
    const ahead = screen.getByText("$100 ahead").parentElement as HTMLElement;
    expect(ahead.style.width).toBe("");
    expect(ahead.className).toContain("flex-1");
  });
});

describe("OnlyOneStoreNote", () => {
  it("counts and names what only one store has, with what each side is worth", () => {
    render(
      <OnlyOneStoreNote
        what="exception types only one store had"
        onlyMine={["Backup", "Modified"]}
        onlyTheirs={["Cancelled"]}
        mineWorth="$212"
        theirsWorth="$40"
        compareStoreName="IGA 10"
      />,
    );
    expect(screen.getByText(/exception types only one store had/)).toBeTruthy();
    expect(screen.getByText("$212")).toBeTruthy();
    expect(screen.getByText("Backup, Modified", { exact: false })).toBeTruthy();
    expect(screen.getByText("Only at IGA 10:")).toBeTruthy();
  });
});
