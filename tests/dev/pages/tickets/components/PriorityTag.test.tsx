import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import PriorityTag from "@/pages/tickets/dev/components/PriorityTag";

describe("PriorityTag", () => {
  it("capitalises the priority", () => {
    render(<PriorityTag priority="high" size="row" />);
    expect(screen.getByText("High")).toBeInTheDocument();
  });
});
