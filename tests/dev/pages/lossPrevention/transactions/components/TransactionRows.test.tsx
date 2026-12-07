import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import type { TransactionOverview } from "@/interfaces";
import TransactionRows from "@/pages/lossPrevention/dev/transactions/components/TransactionRows";

const overview = {
  transaction_id: "4521",
  sale_date: "2026-10-30",
  qty: 2,
  total_sales: 12.5,
} as TransactionOverview;

describe("LP transaction rows", () => {
  it("holds the list's place with bars while it loads, saying what is loading", () => {
    render(
      <TransactionRows
        fetchingCashierTransactions
        transactionLoadingMessage="Loading Transactions..."
        filteredOverviews={[overview]}
        handleRowClick={vi.fn()}
      />,
    );
    expect(screen.getByRole("status").textContent).toBe("Loading Transactions...");
    expect(screen.queryByText("4521")).toBeNull();
  });

  it("lists the transactions once they are in", () => {
    render(
      <TransactionRows
        fetchingCashierTransactions={false}
        transactionLoadingMessage=""
        filteredOverviews={[overview]}
        handleRowClick={vi.fn()}
      />,
    );
    expect(screen.queryByRole("status")).toBeNull();
    expect(screen.getByRole("button", { name: "4521" })).toBeTruthy();
  });
});
