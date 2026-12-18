import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import PhoneResultsSkeleton from "@/components-dev/skeleton/PhoneResultsSkeleton";

describe("Phone results skeleton", () => {
  it("draws the scope card then store cards, and says what is loading", () => {
    const { container } = render(<PhoneResultsSkeleton label="Finding sales" list="cards" />);
    expect(screen.getByRole("status").textContent).toBe("Finding sales");
    expect(container.querySelectorAll("section.cc-card-phone")).toHaveLength(5);
  });

  it("draws the scope card then a card of list rows", () => {
    const { container } = render(<PhoneResultsSkeleton label="Loading items" list="rows" />);
    const cards = container.querySelectorAll("section.cc-card-phone");
    expect(cards).toHaveLength(2);
    expect(cards[1].querySelectorAll('[aria-busy="true"] > div')).toHaveLength(6);
  });

  it("shows the step the load is on", () => {
    render(<PhoneResultsSkeleton label="Loading" progress="Reading week 2 of 4" list="cards" />);
    expect(screen.getByRole("status").textContent).toBe("Reading week 2 of 4");
  });
});
