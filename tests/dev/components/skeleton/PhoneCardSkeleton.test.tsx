import { describe, expect, it } from "vitest";
import { render } from "@testing-library/react";
import PhoneCardSkeleton from "@/components-dev/skeleton/PhoneCardSkeleton";

describe("Phone card skeleton", () => {
  it("draws a card with its name, figure and paired bars", () => {
    const { container } = render(<PhoneCardSkeleton />);
    const card = container.querySelector("section.cc-card-phone")!;
    expect(card.getAttribute("aria-busy")).toBe("true");
    expect(card.querySelectorAll('[aria-hidden="true"]')).toHaveLength(4);
  });

  it("adds the big figure a scope card leads with", () => {
    const { container } = render(<PhoneCardSkeleton hero />);
    expect(container.querySelectorAll('[aria-hidden="true"]')).toHaveLength(5);
  });
});
