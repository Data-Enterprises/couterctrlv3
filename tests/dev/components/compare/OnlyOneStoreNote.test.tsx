import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import OnlyOneStoreNote from "@/components-dev/compare/OnlyOneStoreNote";

/*
 * What a comparison leaves out because only one store has it: counted, worth
 * and named per store.
 */

const text = (el: HTMLElement) => el.textContent?.replace(/\s+/g, " ").trim();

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

describe("OnlyOneStoreNote in Sales' words", () => {
  it("names the departments only one store carries, by store", () => {
    const { container } = render(
      <OnlyOneStoreNote
        what="departments only one store carries"
        onlyMine={["Floral"]}
        onlyTheirs={["Fuel", "Pharmacy"]}
        mineWorth="$120.00"
        theirsWorth="$900.00"
        compareStoreName="TUPELO"
      />,
    );
    const t = text(container);
    expect(t).toMatch(/Not compared — departments only one store carries: 1 only here worth \$120\.00 · 2 only at TUPELO worth \$900\.00\./);
    expect(t).toMatch(/Only here: Floral/);
    expect(t).toMatch(/Only at TUPELO: Fuel, Pharmacy/);
  });
});
