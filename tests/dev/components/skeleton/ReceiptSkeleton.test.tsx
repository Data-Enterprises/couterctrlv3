import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import ReceiptSkeleton from "@/components-dev/skeleton/ReceiptSkeleton";

describe("Receipt skeleton", () => {
  it("draws a receipt's lines as bars and says what is loading", () => {
    const { container } = render(<ReceiptSkeleton label="Fetching transaction" lines={5} />);
    expect(screen.getByRole("status").textContent).toBe("Fetching transaction");
    expect(container.querySelectorAll(".grid")).toHaveLength(5);
  });
});
