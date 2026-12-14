import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import Receipt from "@/components-dev/eventPerf/components/Receipt";
import type { EventReceipt } from "@/components-dev/eventPerf/utils";

const txn: EventReceipt = {
  saleId: "1234",
  day: "2026-12-10",
  time: "101500",
  terminal: "2",
  cashierName: "Pat",
  storeName: "Main St",
  storeid: 1,
  lines: 3,
  amount: 12.5,
};

describe("Receipt", () => {
  it("keeps the header and draws the lines as bars while the receipt loads", () => {
    const { container } = render(<Receipt txn={txn} receipt={null} when="Dec 10" />);
    expect(screen.getByText("Main St")).toBeTruthy();
    expect(screen.getByRole("status").textContent).toBe("Loading receipt");
    expect(container.querySelector('[aria-busy="true"]')).not.toBeNull();
    expect(screen.queryByText(/Loading receipt\.\.\./)).toBeNull();
  });
});
