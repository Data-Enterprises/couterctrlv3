import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import LookupSkeleton from "@/pages/lookup/dev/mobile/components/LookupSkeleton";

describe("LookupSkeleton", () => {
  it("says the item is being looked up and marks the screen busy", () => {
    const { container } = render(<LookupSkeleton />);
    expect(screen.getByRole("status")).toHaveTextContent("Looking up item");
    expect(container.firstElementChild).toHaveAttribute("aria-busy", "true");
  });

  it("draws the report's cards in outline, not a pill", () => {
    const { container } = render(<LookupSkeleton />);
    expect(container.querySelectorAll("section.cc-card-phone")).toHaveLength(3);
    expect(screen.queryByText(/Looking up item\.\.\./)).toBeNull();
  });
});
