import { beforeAll, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { Provider } from "react-redux";
import { setupStore } from "@/store";
import { setSaleTypes, setSearchedScope, setSelectedStoreId, setSelectedStoreNumber, setStoreSales } from "@/features/dev/devLossPreventionSlice";
import SignalTab from "@/pages/lossPrevention/dev/signals/SignalTab";
import type { ExceptionLine } from "@/api/exceptionLines";

/*
 * The Cashiers tab: every cashier graded against their own usual week, the
 * picked one's finding with its tiles, the carousel, Show all items, and the
 * way through to their transactions.
 */

const line = (over: Partial<ExceptionLine>): ExceptionLine => ({
  storeid: 104, store_name: "104 Oakdale", store_number: "104", sale_type: "Refunded",
  sale_date: "2026-11-28T00:00:00", line_number: 1, terminal: 4, total_sales: -40, net_sales: -40,
  sale_id: "x", product_code: "0001", product_description: "Drill kit", price_type: null, qty: -1,
  weight: null, is_discounted: null, is_coupon: null, total_rounded_tax: null, cashier_number: 12,
  cashier_name: "Dana R.", sale_start_time: "165210", sale_end_time: null, ...over,
});

const WEEK = [
  ...Array.from({ length: 6 }, (_, i) => line({ sale_id: `d${i}`, product_code: `p${i}`, product_description: `Item ${i}` })),
  line({ sale_id: "m1", cashier_number: 7, cashier_name: "Marcus T.", terminal: 2, total_sales: -5 }),
];
const USUAL = [line({ sale_id: "u1", sale_date: "2026-11-18T00:00:00", total_sales: -20 }), line({ sale_id: "u2", sale_date: "2026-11-11T00:00:00", cashier_number: 7, cashier_name: "Marcus T.", terminal: 2, total_sales: -10 })];

vi.mock("@/utils/exceptionLinesLoad", () => ({
  loadWeekExceptions: (_u: string, _t: string, _id: number, _n: string, start: string) => Promise.resolve(start === "2026-11-23" ? WEEK : USUAL),
}));

const opened = () => {
  const store = setupStore();
  store.dispatch(setSearchedScope({ singleDate: "11/29/2026", type: "Store", lastStore: 104, lastGroup: 0 }));
  store.dispatch(setSaleTypes([{ sale_type: "Refunded" }]));
  store.dispatch(setSelectedStoreId(104));
  store.dispatch(setSelectedStoreNumber("104"));
  return store;
};

describe("Loss Prevention's Cashiers tab", () => {
  // The carousel slides its track; jsdom has no scrolling.
  beforeAll(() => {
    Element.prototype.scrollTo = vi.fn();
  });

  it("grades each cashier, opens the worst on its finding and carousel, and shows all items", async () => {
    const store = opened();
    render(
      <Provider store={store}>
        <SignalTab subject="cashier" />
      </Provider>,
    );
    await waitFor(() => expect(screen.getByText("It stands out.")).toBeTruthy());
    expect(screen.getAllByText("Dana R.").length).toBeGreaterThan(0);
    expect(screen.getByText("It stands out.")).toBeTruthy();
    expect(screen.getByText("More often ✗")).toBeTruthy();
    // The carousel opens on Types and moves to Items.
    fireEvent.click(screen.getByText("Items"));
    expect(store.getState().dev.lossPrevention.slideBySubject.cashier).toBe("items");
    fireEvent.click(screen.getByText("Show all 6 items ›"));
    expect(screen.getByText("Dana R. | items on the exceptions")).toBeTruthy();
  });

  it("opens the Transactions tab filtered to the picked cashier", async () => {
    const store = opened();
    render(
      <Provider store={store}>
        <SignalTab subject="cashier" />
      </Provider>,
    );
    await waitFor(() => expect(screen.getByText(/See these transactions/)).toBeTruthy());
    fireEvent.click(screen.getByText(/See these transactions/));
    const s = store.getState().dev.lossPrevention;
    expect(s.storeTab).toBe("transactions");
    expect(s.txFilters.cashier).toBe("12");
  });

  it("opens the picked cashier's investigation on the picked type", async () => {
    const store = opened();
    render(
      <Provider store={store}>
        <SignalTab subject="cashier" />
      </Provider>,
    );
    await waitFor(() => expect(screen.getByText("Investigate")).toBeTruthy());
    fireEvent.click(screen.getByText("Investigate"));
    expect(store.getState().dev.lossPrevention.investigation).toEqual({ kind: "cashier", type: "all", cashier: "12", cashierName: "Dana R." });
  });
});

describe("Loss Prevention's Types tab", () => {
  beforeAll(() => {
    Element.prototype.scrollTo = vi.fn();
  });

  it("grades each exception type, reads its rate against the store's sales, and opens its transactions", async () => {
    const store = opened();
    // $1,000 of sales a day this week, so the week's $245 of refunds is 3.50% of sales.
    const byDay: Record<string, { net: number; qty: number }> = {};
    ["2026-11-23", "2026-11-24", "2026-11-25", "2026-11-26", "2026-11-27", "2026-11-28", "2026-11-29"].forEach((d) => (byDay[d] = { net: 1000, qty: 500 }));
    store.dispatch(setStoreSales({ key: "0|104|2026-11-23", byStore: { "104|104": byDay } }));
    render(
      <Provider store={store}>
        <SignalTab subject="type" />
      </Provider>,
    );
    await waitFor(() => expect(screen.getByText("Type")).toBeTruthy());
    expect(screen.getAllByText("Refunded").length).toBeGreaterThan(0);
    expect(screen.getByText("% of sales")).toBeTruthy();
    expect(screen.getByText("3.50%")).toBeTruthy();
    // A type's carousel opens on By day; it has no Types slide of its own.
    expect(screen.getByText("By day")).toBeTruthy();
    expect(screen.queryByText("Types")).toBeNull();
    fireEvent.click(screen.getByText(/See these transactions/));
    const s = store.getState().dev.lossPrevention;
    expect(s.storeTab).toBe("transactions");
    expect(s.txFilters).toMatchObject({ type: "Refunded", cashier: null, lane: null });
  });
});
