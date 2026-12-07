import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import EntryCardLoading from "@/components-dev/loading/EntryCardLoading";

describe("Entry card loading", () => {
  it("draws the card's fields as bars, says what it is doing and names the search", () => {
    const { container } = render(
      <EntryCardLoading message="Finding coupons..." context="Store 942 | 11/01 – 11/07" />,
    );
    expect(screen.getByRole("status").textContent).toBe("Finding coupons...");
    expect(screen.getByText("Store 942 | 11/01 – 11/07")).toBeTruthy();
    expect(screen.getByTestId("entry-card-loading").getAttribute("aria-busy")).toBe("true");
    expect(container.querySelector(".loading-pill")).toBeNull();
  });
});
