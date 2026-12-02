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
  setTypeTotals,
} from "@/features/dev/devLossPreventionSlice";
import StorePanel from "@/pages/lossPrevention/dev/store/StorePanel";
import { searchKeyOf } from "@/pages/lossPrevention/dev/hooks/totals";
import { groupShareOf, storeDayCards, storeKpis } from "@/pages/lossPrevention/dev/store/utils";
import { hourBars } from "@/pages/lossPrevention/dev/utils/hours";
import { hourFacts, hourTipRows } from "@/pages/lossPrevention/dev/summary/utils";
import { arrowTag, formatChange } from "@/pages/lossPrevention/dev/utils";
import type { ExceptionLine } from "@/api/exceptionLines";
import type { CashierDetails } from "@/interfaces";
import type { Signal } from "@/pages/lossPrevention/dev/interfaces";

/*
 * A store, laid out like Sales' store panel: its title bar, KPIs against the
 * usual week, day cards, tabs, and the Summary tab.
 */

const line = (over: Partial<ExceptionLine>): ExceptionLine => ({
  storeid: 104, store_name: "104 Oakdale", store_number: "104", sale_type: "Refunded",
  sale_date: "2026-11-28T00:00:00", line_number: 1, terminal: 4, total_sales: -10, net_sales: -10,
  sale_id: "x", product_code: "0001", product_description: "Drill kit", price_type: null, qty: -1,
  weight: null, is_discounted: null, is_coupon: null, total_rounded_tax: null, cashier_number: 12,
  cashier_name: "Dana R.", sale_start_time: "165210", sale_end_time: null, ...over,
});

const WEEK = [
  line({ sale_id: "a", total_sales: -186 }),
  line({ sale_id: "b", total_sales: -94, cashier_number: 7, cashier_name: "Marcus T.", terminal: 2, sale_type: "Voided", sale_start_time: "224100" }),
];
const USUAL = [line({ sale_id: "u1", sale_date: "2026-11-21T00:00:00", total_sales: -60 })];

vi.mock("@/utils/exceptionLinesLoad", () => ({
  loadWeekExceptions: (_u: string, _t: string, _id: number, _n: string, start: string) =>
    Promise.resolve(start === "2026-11-23" ? WEEK : USUAL),
}));

const d = (store: string, amount: number): CashierDetails => ({
  transaction_count: 1, total_items: 1, amount, qty: 1, avg_item_amount: 0, avg_item_qty: 0, weight: 0,
  sale_type: "Refunded", storeid: Number(store), store_number: store, store_name: `${store} Store`, sale_date: "",
  cashier_count: 1, average_dollars: 0, average_qty: 0,
});

const opened = () => {
  const store = setupStore();
  store.dispatch(setSearchedScope({ singleDate: "11/29/2026", type: "Group", lastStore: 0, lastGroup: 3 }));
  store.dispatch(setSaleTypes([{ sale_type: "Refunded" }, { sale_type: "Voided" }]));
  store.dispatch(
    setTypeTotals({ key: searchKeyOf({ useGroups: 1, searchValue: 3, lpStart: "2026-11-23" }), week: [d("104", -280), d("117", -100)], usual: [d("104", -120), d("117", -200)] }),
  );
  store.dispatch(setSelectedStoreId(104));
  store.dispatch(setSelectedStoreNumber("104"));
  return store;
};

describe("Loss Prevention's store panel", () => {
  it("shows the store's KPIs, day cards, tabs and Summary once its lines are read", async () => {
    const store = opened();
    render(
      <Provider store={store}>
        <StorePanel />
      </Provider>,
    );
    expect(screen.getByText("Weekly LP Report")).toBeTruthy();
    await waitFor(() => expect(screen.getByText("By exception type")).toBeTruthy());
    expect(screen.getByText("Group share")).toBeTruthy();
    expect(screen.getByText("Cashiers to look at")).toBeTruthy();
    expect(screen.getByText("When it happened")).toBeTruthy();
    fireEvent.click(screen.getByText("All cashiers ›"));
    expect(store.getState().dev.lossPrevention.storeTab).toBe("cashiers");
  });

  it("names both stores in its title in compare mode, as Sales' does", () => {
    const store = opened();
    store.dispatch(setCounterpart({ storeid: 117, storeNumber: "117", storeName: "117 Riverside" }));
    render(
      <Provider store={store}>
        <StorePanel />
      </Provider>,
    );
    expect(screen.getByText(/ vs 117 Riverside$/)).toBeTruthy();
    expect(screen.queryByText("Weekly LP Report")).toBeNull();
  });
});

describe("the store panel's figures", () => {
  it("grades the KPIs against the usual week", () => {
    const cells = storeKpis(WEEK, USUAL, 2, "amount", 5, null);
    expect(cells.map((c) => c.label)).toEqual(["Exceptions", "Transactions", "Avg ticket", "Qty"]);
    // $280 against a usual $30, to the cent, with the rise as an arrow.
    expect(cells[0]).toMatchObject({ value: "$280.00", usual: "$30.00", tag: "▲ 833.33%", grade: "critical" });
  });

  it("works out the store's share of the group", () => {
    const rows = [
      { key: "104|104", label: "a", totals: { trans: 1, lineCount: 1, qty: 1, amount: 75, avgTicket: 75 }, usual: { trans: 1, lineCount: 1, qty: 1, amount: 50, avgTicket: 50 }, pct: 50, grade: "critical" },
      { key: "117|117", label: "b", totals: { trans: 1, lineCount: 1, qty: 1, amount: 25, avgTicket: 25 }, usual: { trans: 1, lineCount: 1, qty: 1, amount: 50, avgTicket: 50 }, pct: -50, grade: "healthy" },
    ] as Signal[];
    expect(groupShareOf(rows, "104|104", "amount")).toEqual({ now: 75, usual: 50 });
    expect(groupShareOf(rows.slice(0, 1), "104|104", "amount")).toBeNull();
  });

  it("builds the store's day cards against the same weekday", () => {
    const cards = storeDayCards(WEEK, USUAL, "2026-11-23", "amount");
    expect(cards.days.find((c) => c.iso === "2026-11-28")).toMatchObject({ value: "$280" });
  });

  it("finds the busiest hour, the off-hours transactions and the biggest single one", () => {
    const bars = hourBars(WEEK, USUAL, "amount");
    expect(bars[0].hour).toBe(16);
    expect(bars[bars.length - 1].hour).toBe(22);
    expect(hourFacts(WEEK, USUAL, bars)).toEqual([
      { label: "Busiest hour", value: "4 pm – 5 pm" },
      { label: "Outside its usual hours", value: "1 transaction" },
      { label: "Biggest single", value: "$186 refunded" },
    ]);
  });

  it("reads an hour's tooltip the way Sales' does", () => {
    const bar = { hour: 17, label: "5p", now: 947, usual: 82, trans: 6, qty: 9 };
    expect(hourTipRows(bar, 1894, "amount")).toEqual([
      ["Exceptions", "$947.00"],
      ["Usual", "$82.00"],
      ["vs usual", "▲ 1,054.88%"],
      ["Share of the week", "50.0%"],
      ["Transactions", "6"],
      ["Qty", "9"],
    ]);
  });

  it("prints a big change with commas", () => {
    // Cam: $907.82 against a usual $1.75.
    expect(formatChange(51924.07)).toBe("+51,924.07%");
    expect(arrowTag(51924.07, "%", 2)).toBe("▲ 51,924.07%");
    expect(formatChange(208.99)).toBe("+208.99%");
    expect(formatChange(-34.41)).toBe("-34.41%");
    expect(arrowTag(8.8, " pts", 1)).toBe("▲ 8.8 pts");
  });
});
