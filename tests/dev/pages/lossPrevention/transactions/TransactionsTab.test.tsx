import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { Provider } from "react-redux";
import { setupStore } from "@/store";
import {
  setSaleTypes,
  setSearchedScope,
  setSelectedStoreId,
  setSelectedStoreNumber,
  setTxFilters,
} from "@/features/dev/devLossPreventionSlice";
import TransactionsTab from "@/pages/lossPrevention/dev/transactions/TransactionsTab";
import { filterTxRows, txRowsOf } from "@/pages/lossPrevention/dev/utils/rows";
import { receiptTotals } from "@/pages/lossPrevention/dev/receipt/utils";
import { LP_TX_FILTERS_DEFAULT } from "@/features/dev/devLossPreventionSlice";
import type { ExceptionLine } from "@/api/exceptionLines";
import type { TransactionListItem } from "@/interfaces";

/*
 * The Transactions tab: every exception transaction, flagged ones first, the
 * filters another tab can set, and the whole receipt with its exception lines
 * highlighted.
 */

const line = (over: Partial<ExceptionLine>): ExceptionLine => ({
  storeid: 104, store_name: "104 Oakdale", store_number: "104", sale_type: "Refunded",
  sale_date: "2026-11-28T00:00:00", line_number: 1, terminal: 4, total_sales: -10, net_sales: -10,
  sale_id: "104-88213-4-11-28-2026", product_code: "0001", product_description: "Drill kit", price_type: null, qty: -1,
  weight: null, is_discounted: null, is_coupon: null, total_rounded_tax: null, cashier_number: 12,
  cashier_name: "Dana R.", sale_start_time: "165210", sale_end_time: null, ...over,
});

const WEEK = [
  line({ total_sales: -186.4 }),
  line({ sale_id: "104-71540-2-11-27-2026", sale_date: "2026-11-27T00:00:00", terminal: 2, cashier_number: 7, cashier_name: "Marcus T.", sale_type: "Voided", total_sales: -78.5, sale_start_time: "224100" }),
];
const USUAL = [line({ sale_id: "u", sale_date: "2026-11-21T00:00:00", total_sales: -20, sale_start_time: "120000" })];

const receipt = vi.fn();
vi.mock("@/utils/exceptionLinesLoad", () => ({
  loadWeekExceptions: (_u: string, _t: string, _id: number, _n: string, start: string) => Promise.resolve(start === "2026-11-23" ? WEEK : USUAL),
}));
vi.mock("@/components/toasts/hooks/useToast", () => ({
  useToast: () => ({ error: vi.fn(), warn: vi.fn(), success: vi.fn() }),
}));
vi.mock("@/api/lossPrevention", () => ({
  getCashierTransaction: (...args: unknown[]) => receipt(...args),
  emailTransaction: () => Promise.resolve({ data: { error: 0 } }),
}));

const r = (over: Partial<TransactionListItem>) =>
  ({ sale_type: "Sale", net_sales: 0, total_rounded_tax: 0, line_number: 1, product_description: "", product_code: "", qty: 1, terminal: "4", cashier_name: "Dana R.", ...over }) as TransactionListItem;

const opened = () => {
  const store = setupStore();
  store.dispatch(setSearchedScope({ singleDate: "11/29/2026", type: "Store", lastStore: 104, lastGroup: 0 }));
  store.dispatch(setSaleTypes([{ sale_type: "Refunded" }, { sale_type: "Voided" }]));
  store.dispatch(setSelectedStoreId(104));
  store.dispatch(setSelectedStoreNumber("104"));
  return store;
};

describe("Loss Prevention's Transactions tab", () => {
  it("lists each exception transaction by its sale number and opens the whole receipt", async () => {
    receipt.mockResolvedValue({
      data: {
        error: 0,
        transaction: [
          r({ line_number: 1, sale_type: "Refunded", product_description: "Cordless drill kit 20V", net_sales: -129 }),
          r({ line_number: 2, sale_type: "Sale", product_description: "Claw hammer 16 oz", net_sales: 18.99 }),
          r({ line_number: 3, sale_type: "Tender", product_description: "Cash", net_sales: -110.01 }),
        ],
      },
    });
    render(
      <Provider store={opened()}>
        <TransactionsTab />
      </Provider>,
    );
    // It opens on flagged transactions only.
    await waitFor(() => expect(screen.getByText("71540")).toBeTruthy());
    expect(screen.getAllByText("Outside usual hours").length).toBeGreaterThan(0);
    expect((screen.getByLabelText("Flagged only") as HTMLInputElement).checked).toBe(true);
    fireEvent.click(screen.getByText("88213"));
    // The receipt carries its trans number above the date; no header bar.
    await waitFor(() => expect(screen.getByText("Trans")).toBeTruthy());
    expect(screen.getAllByText("88213")).toHaveLength(2);
    await waitFor(() => expect(screen.getByText(/Cordless drill kit 20V/)).toBeTruthy());
    expect(screen.getByText(/Claw hammer 16 oz/)).toBeTruthy();
    expect(screen.getByText("11/28/2026 Sat")).toBeTruthy();
    expect(screen.getByText("Time")).toBeTruthy();
    expect(screen.getByText("Dana R. on Lane 4")).toBeTruthy();
    expect(screen.getByText("1 of 2 lines are exceptions | $129.00")).toBeTruthy();
    // Close slides the rail out, then it goes.
    fireEvent.click(screen.getByLabelText("Close receipt"));
    expect(screen.getByText("Trans")).toBeTruthy();
    await waitFor(() => expect(screen.queryByText("Trans")).toBeNull());
  });

  it("opens filtered when another tab set the cashier", async () => {
    const store = opened();
    store.dispatch(setTxFilters({ cashier: "7", flaggedOnly: false }));
    render(
      <Provider store={store}>
        <TransactionsTab />
      </Provider>,
    );
    await waitFor(() => expect(screen.getByText("71540")).toBeTruthy());
    expect(screen.queryByText("88213")).toBeNull();
    fireEvent.click(screen.getByText("Clear the cashier and lane"));
    expect(screen.getByText("88213")).toBeTruthy();
  });
});

describe("the Transactions helpers", () => {
  it("make one row per transaction, flagged first, with the sale number", () => {
    const flags = new Map([["104-71540-2-11-27-2026", ["offHours" as const]]]);
    const rows = txRowsOf(WEEK, flags);
    expect(rows.map((x) => [x.number, x.flag])).toEqual([
      ["71540", "offHours"],
      ["88213", null],
    ]);
    expect(rows[1]).toMatchObject({ when: "Sat 4:52 pm", lane: "Lane 4", cashier: "Dana R.", type: "Refunded", qty: 1, total: 186.4 });
  });

  it("filter on type, cashier, lane and flagged only", () => {
    const rows = txRowsOf(WEEK, new Map());
    const all = { ...LP_TX_FILTERS_DEFAULT, flaggedOnly: false };
    expect(filterTxRows(rows, { ...all, type: "Voided" }).map((x) => x.number)).toEqual(["71540"]);
    expect(filterTxRows(rows, { ...all, lane: "4" }).map((x) => x.number)).toEqual(["88213"]);
    expect(filterTxRows(rows, LP_TX_FILTERS_DEFAULT)).toEqual([]);
  });

  it("total a receipt and count its exception lines", () => {
    const t = receiptTotals([
      r({ sale_type: "Refunded", net_sales: -129, total_rounded_tax: -7.74 }),
      r({ sale_type: "Sale", net_sales: 18.99, total_rounded_tax: 1.14 }),
      r({ sale_type: "Tender", net_sales: -116.61 }),
    ]);
    expect(t.subtotal).toBeCloseTo(-110.01);
    expect(t.tax).toBeCloseTo(-6.6);
    expect(t).toMatchObject({ itemCount: 2, exceptionCount: 1, exceptionAmount: 129 });
    expect(t.tenders).toHaveLength(1);
  });

  it("leaves voided and cancelled lines, and a payment marked only by its code, out of the total", () => {
    const t = receiptTotals([
      r({ sale_type: "Sale", net_sales: 20, total_rounded_tax: 1.2 }),
      r({ sale_type: "Voided", net_sales: 5, total_rounded_tax: 0.3 }),
      r({ sale_type: "Cancelled", net_sales: 7, total_rounded_tax: 0.4 }),
      r({ sale_type: "Refunded", net_sales: -5, total_rounded_tax: -0.3 }),
      r({ sale_type: "Sale", product_code: "TENDER", net_sales: 15.9 }),
    ]);
    expect(t.subtotal).toBeCloseTo(15);
    expect(t.total).toBeCloseTo(15.9);
    expect(t.tenders).toHaveLength(1);
    // Three exceptions, and the refund does not cancel the void.
    expect(t.exceptionCount).toBe(3);
    expect(t.exceptionAmount).toBeCloseTo(17);
  });
});
