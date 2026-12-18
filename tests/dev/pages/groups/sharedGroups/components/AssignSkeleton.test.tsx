import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import AssignSkeleton from "@/pages/groups/dev/sharedGroups/components/AssignSkeleton";

describe("Assign skeleton", () => {
  it("draws two lists of bars and says what is loading once", () => {
    const { container } = render(<AssignSkeleton label="Loading users" />);
    expect(screen.getAllByRole("status")).toHaveLength(1);
    expect(screen.getByRole("status")).toHaveTextContent("Loading users");
    expect(container.querySelectorAll("[aria-busy=true]")).toHaveLength(2);
  });
});
