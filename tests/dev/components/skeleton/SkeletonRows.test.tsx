import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import SkeletonRows from "@/components-dev/skeleton/SkeletonRows";

describe("Skeleton rows", () => {
  it("draws the rows asked for, with their figures, and says what is coming", () => {
    const { container } = render(<SkeletonRows label="Loading stores" rows={5} figures={4} dot />);
    expect(screen.getByRole("status").textContent).toBe("Loading stores");
    const rows = container.querySelectorAll('[aria-busy="true"] > div');
    expect(rows).toHaveLength(5);
    // Dot, name and four figures.
    expect(rows[0].querySelectorAll('[aria-hidden="true"]')).toHaveLength(6);
  });

  it("draws the columns, detail line and row height it is given", () => {
    const { container } = render(
      <SkeletonRows rows={3} cols={["68px", "56px"]} subline height={50} />,
    );
    const rows = container.querySelectorAll<HTMLElement>('[aria-busy="true"] > div');
    expect(rows).toHaveLength(3);
    expect(rows[0].style.height).toBe("50px");
    const bars = [...rows[0].querySelectorAll<HTMLElement>('[aria-hidden="true"]')];
    // Name, its detail line, then the two columns at their own widths.
    expect(bars).toHaveLength(4);
    expect(bars.slice(2).map((b) => b.style.width)).toEqual(["68px", "56px"]);
  });

  it("leaves the saying to an outer skeleton when given no label", () => {
    render(<SkeletonRows rows={2} />);
    expect(screen.queryByRole("status")).toBeNull();
  });
});
