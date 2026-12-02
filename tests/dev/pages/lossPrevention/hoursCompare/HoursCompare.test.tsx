import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { Provider } from "react-redux";
import { setupStore } from "@/store";
import {
  setCounterpart,
  setSaleTypes,
  setSearchedScope,
  setSelectedStoreId,
  setSelectedStoreNumber,
} from "@/features/dev/devLossPreventionSlice";
import HoursCompare from "@/pages/lossPrevention/dev/hoursCompare/HoursCompare";
import { hourGroups, hourPairs, widestGapHour } from "@/pages/lossPrevention/dev/hoursCompare/utils";
import type { ExceptionLine } from "@/api/exceptionLines";

/*
 * Hours compare: every hour both stores side by side on one chart, each graded
 * on its own usual, Totals or Share, and the hour where the open store most
 * outran the counterpart in the readout.
 */

const line = (over: Partial<ExceptionLine>): ExceptionLine => ({
  storeid: 104, store_name: "104 Oakdale", store_number: "104", sale_type: "Refunded",
  sale_date: "2026-11-28T00:00:00", line_number: 1, terminal: 4, total_sales: -100, net_sales: -100,
  sale_id: "x", product_code: "0001", product_description: "Drill kit", price_type: null, qty: -1,
  weight: null, is_discounted: null, is_coupon: null, total_rounded_tax: null, cashier_number: 12,
  cashier_name: "Dana R.", sale_start_time: "170000", sale_end_time: null, ...over,
});

// 104 rings $300 at 5 pm against a usual $50; 117 rings $100 at 5 pm against its usual $100, and $100 at 4 pm.
const HERE_WEEK = [line({ sale_id: "a", total_sales: -300 })];
const HERE_USUAL = [line({ sale_id: "u", total_sales: -100, sale_date: "2026-11-21T00:00:00" })];
const THEIR_WEEK = [line({ storeid: 117, store_number: "117", sale_id: "b" }), line({ storeid: 117, store_number: "117", sale_id: "c", sale_start_time: "160000" })];
const THEIR_USUAL = [line({ storeid: 117, store_number: "117", sale_id: "v", total_sales: -200, sale_date: "2026-11-21T00:00:00" })];

vi.mock("@/utils/exceptionLinesLoad", () => ({
  loadWeekExceptions: (_u: string, _t: string, id: number, _n: string, start: string) =>
    Promise.resolve(id === 104 ? (start === "2026-11-23" ? HERE_WEEK : HERE_USUAL) : start === "2026-11-23" ? THEIR_WEEK : THEIR_USUAL),
}));

const opened = () => {
  const store = setupStore();
  store.dispatch(setSearchedScope({ singleDate: "11/29/2026", type: "Group", lastStore: 0, lastGroup: 3 }));
  store.dispatch(setSaleTypes([{ sale_type: "Refunded" }]));
  store.dispatch(setSelectedStoreId(104));
  store.dispatch(setSelectedStoreNumber("104"));
  store.dispatch(setCounterpart({ storeid: 117, storeNumber: "117", storeName: "117 Riverside" }));
  return store;
};

describe("Loss Prevention's Hours compare", () => {
  it("charts both stores by hour and opens the readout on the widest gap", async () => {
    const store = opened();
    render(
      <Provider store={store}>
        <HoursCompare />
      </Provider>,
    );
    await waitFor(() => expect(screen.getByText("5 pm – 6 pm")).toBeTruthy());
    expect(screen.getByTitle("4p")).toBeTruthy();
    expect(screen.getByText("+$200 against 117 Riverside in this hour")).toBeTruthy();
    fireEvent.click(screen.getByText("Share"));
    fireEvent.click(screen.getByTitle("Back to all stores"));
    expect(store.getState().dev.lossPrevention.counterpart).toBeNull();
  });
});

describe("the hour pairs", () => {
  it("line up every hour either store traded, each graded on its own usual, with shares of its own week", () => {
    const pairs = hourPairs({ week: HERE_WEEK, usual: HERE_USUAL }, { week: THEIR_WEEK, usual: THEIR_USUAL }, "amount", 5);
    expect(pairs.map((p) => p.label)).toEqual(["4p", "5p"]);
    const five = pairs[1];
    expect(five.here).toMatchObject({ now: 300, usual: 50, pct: 500, grade: "critical", share: 100 });
    expect(five.theirs).toMatchObject({ now: 100, usual: 100, pct: 0, grade: "healthy", share: 50 });
    expect(widestGapHour(pairs)?.hour).toBe(17);
    const shares = hourGroups(pairs, "share");
    expect(shares[1].mine).toMatchObject({ value: 100, tone: "bg-red-500" });
    expect(shares[1].theirs).toMatchObject({ value: 50, usual: 100, tone: "bg-brand_navy/30" });
  });
});
