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

  it("leaves the saying to an outer skeleton when given no label", () => {
    render(<SkeletonRows rows={2} />);
    expect(screen.queryByRole("status")).toBeNull();
  });
});
