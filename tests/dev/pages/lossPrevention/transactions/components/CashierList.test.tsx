import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import CashierList from "@/pages/lossPrevention/dev/transactions/components/CashierList";

const props = {
  cashierGrades: [],
  visibleGrades: [],
  critCount: 0,
  watchCount: 0,
  okCount: 0,
  cashierSevFilter: "all" as const,
  setCashierSevFilter: vi.fn(),
  selectedCashier: { cashier_number: 0 },
  onCashierClick: vi.fn(),
};

describe("LP cashier list", () => {
  it("draws the cashier rows as bars while they load, not a line of text", () => {
    render(<CashierList {...props} fetchingCashierTransactions />);
    expect(screen.getByRole("status").textContent).toBe("Loading cashiers");
    expect(screen.queryByText(/Loading cashiers…/)).toBeNull();
  });

  it("says there are no cashiers once the read is back empty", () => {
    render(<CashierList {...props} fetchingCashierTransactions={false} />);
    expect(screen.getByText("No cashier data")).toBeTruthy();
  });
});
