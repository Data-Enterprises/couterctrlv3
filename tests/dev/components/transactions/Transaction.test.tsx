import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import Transaction from "@/components-dev/transactions/Transaction";
import type { TransactionListItem } from "@/interfaces";

vi.mock("@/hooks", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/hooks")>()),
  useAppSelector: (pick: (s: unknown) => unknown) =>
    pick({
      app: { url: "", token: "", isMobile: false },
      dev: { lossPrevention: { selectedSaleType: "Sale" } },
    }),
}));

vi.mock("@/components/toasts/hooks/useToast", () => ({
  useToast: () => ({ success: vi.fn(), error: vi.fn(), info: vi.fn() }),
}));

const line = (
  n: number,
  sale_type: string,
  product_code: string,
  total_sales: number,
  qty = 1,
  tax: number | null = null,
) =>
  ({
    sale_id: "100024-106-3-12-1-2026",
    sale_date: "2026-12-01T00:00:00",
    sale_start_time: "13:51:20",
    sale_end_time: "13:51:20",
    terminal: "3",
    cashier_name: "",
    line_number: n,
    sale_type,
    product_code,
    product_description: `LINE ${n}`,
    total_sales,
    net_sales: total_sales,
    qty,
    total_rounded_tax: tax,
    is_coupon: null,
    coupon_amount: 0,
    fs: 0,
    fsa: 0,
    wic: 0,
  }) as unknown as TransactionListItem;

/** Bill's Cash Saver 407, receipt 106 on 12/1: 468 lettuce cancelled, 468
 *  refunded, one rung. No tender line; $50.36 of sales. */
const RECEIPT_106 = [
  [3.88], [2.56], [2.5], [0.92], [0.9], [1.91], [4.07], [1.91], [0.9], [2.33],
  [4.49, 0], [6.92, 0],
].map(([amount, qty], i) => line(i + 1, "Sale", `item${i + 1}`, amount, qty ?? 1))
  .concat([
    line(13, "Cancelled", "7315002841", 1394.64, 468),
    line(14, "Refunded", "7315002841", -1394.64, -468),
    line(15, "Sale", "7315002841", 2.98),
    line(16, "Sale", "4689", 2.48),
    line(17, "Sale", "4689", 2.48),
    line(18, "Sale", "4091", 0.48, 0),
    line(19, "Sale", "26443000000", 3.18),
    line(20, "Sale", "750301807426", 3.98),
    line(21, "Sale", "7555141101", 1.49),
  ]);

const show = (trans: TransactionListItem[], saleType: string) =>
  render(<Transaction trans={trans} saleType={saleType} />);

/** A footer figure, "Label $0.00"; the type badges hold the label alone. */
const figure = (label: string) =>
  screen.queryAllByText(
    (_, el) =>
      el?.tagName === "SPAN" &&
      (el.textContent ?? "").startsWith(label) &&
      /^ -?\$/.test((el.textContent ?? "").slice(label.length)),
  )[0]?.textContent ?? null;

describe("Transaction totals", () => {
  it("totals receipt 106 as the register recorded it: the cancelled 468 is out, the refund left the register", () => {
    show(RECEIPT_106, "Refunded");
    expect(figure("Net sales")).toBe("Net sales -$1,344.28");
    expect(figure("Refunded")).toBe("Refunded -$1,394.64");
    expect(figure("Total")).toBe("Total -$1,344.28");
  });

  it("totals the same from any list", () => {
    show(RECEIPT_106, "Cancelled");
    expect(figure("Net sales")).toBe("Net sales -$1,344.28");
    expect(figure("Refunded")).toBe("Refunded -$1,394.64");
    expect(figure("Total")).toBe("Total -$1,344.28");
  });

  it("shows the time as the server sends it", () => {
    show(RECEIPT_106, "Refunded");
    expect(screen.getByText(/13:51:20–13:51:20/)).toBeTruthy();
  });

  it("leaves out a closing tender line, as before", () => {
    const trans = [
      line(1, "Sale", "1", 10, 1, 0.7),
      line(2, "Refunded", "2", -4, -1, -0.28),
      line(3, "Tender", "Tender", 6.42),
    ];
    show(trans, "Refunded");
    expect(figure("Net sales")).toBe("Net sales $5.58");
    expect(figure("Refunded")).toBe("Refunded -$4.00");
    expect(figure("Total")).toBe("Total $6.00");
  });

  it("leaves out every line of a split tender", () => {
    const trans = [
      line(1, "Sale", "1", 10),
      line(2, "Refunded", "2", -4, -1),
      line(3, "Tender", "Tender", 5),
      line(4, "Sale", "Tender", 1),
    ];
    show(trans, "Refunded");
    expect(figure("Net sales")).toBe("Net sales $6.00");
    expect(figure("Total")).toBe("Total $6.00");
  });

  it("still shows a real refund as a refund", () => {
    const trans = [
      line(1, "Sale", "1", 10),
      line(2, "Refunded", "2", -5.99, -1),
    ];
    show(trans, "Refunded");
    expect(figure("Refunded")).toBe("Refunded -$5.99");
    expect(figure("Net sales")).toBe("Net sales $4.01");
  });
});
