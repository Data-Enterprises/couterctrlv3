import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import ReceiptView from "@/pages/lossPrevention/dev/transactions/components/ReceiptView";

describe("LP receipt view", () => {
  it("draws the receipt's shape while it is fetched, with the way back already there", () => {
    render(<ReceiptView isReceiptLoading receiptData={null} onBack={vi.fn()} />);
    expect(screen.getByRole("status").textContent).toBe("Fetching transaction");
    expect(screen.queryByTestId("loading-indicator")).toBeNull();
    expect(screen.getByRole("button", { name: "← Back" })).toBeTruthy();
  });
});
