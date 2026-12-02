import { beforeAll, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { Provider } from "react-redux";
import { setupStore } from "@/store";
import {
  setSaleTypes,
  setSearchedScope,
  setSelectedStoreId,
  setSelectedStoreNumber,
  setStoreSales,
  setTypeTotals,
} from "@/features/dev/devLossPreventionSlice";
import { searchKeyOf } from "@/pages/lossPrevention/dev/hooks/totals";
import CompareTab from "@/pages/lossPrevention/dev/compare/CompareTab";
import StoreTabs from "@/pages/lossPrevention/dev/store/components/StoreTabs";
import { pctGapText, rateGapText } from "@/pages/lossPrevention/dev/compare/utils";
import type { CashierDetails } from "@/interfaces";

/*
 * The Compare tab: every other store against its own usual and its exception
 * rate, the store furthest from the open one's drift first, and a pick that
 * makes it the counterpart and lands on Types.
 */

vi.mock("@/utils/exceptionLinesLoad", () => ({ loadWeekExceptions: () => Promise.resolve([]) }));
vi.mock("@/api/lossPrevention", () => ({ getCashierDetails: () => Promise.resolve({ data: { error: 0, sales: [] } }) }));
vi.mock("@/components/toasts/hooks/useToast", () => ({ useToast: () => ({ error: vi.fn(), warn: vi.fn(), success: vi.fn() }) }));

const d = (over: Partial<CashierDetails>): CashierDetails => ({
  transaction_count: 1, total_items: 1, amount: -10, qty: 1, avg_item_amount: 0, avg_item_qty: 0, weight: 0,
  sale_type: "Refunded", storeid: 104, store_number: "104", store_name: "104 Oakdale", sale_date: "",
  cashier_count: 1, average_dollars: 0, average_qty: 0, ...over,
});

const store117 = { storeid: 117, store_number: "117", store_name: "117 Riverside" };
const store120 = { storeid: 120, store_number: "120", store_name: "120 Hillcrest" };

const opened = () => {
  const store = setupStore();
  store.dispatch(setSearchedScope({ singleDate: "11/29/2026", type: "Group", lastStore: 0, lastGroup: 3 }));
  store.dispatch(setSaleTypes([{ sale_type: "Refunded" }]));
  store.dispatch(
    setTypeTotals({
      key: searchKeyOf({ useGroups: 1, searchValue: 3, lpStart: "2026-11-23" }),
      // 104: $900 against a usual $200 (+350%). 117: $210 against $200 (+5%). 120: $150 against $200 (-25%).
      week: [d({ amount: -900 }), d({ ...store117, amount: -210 }), d({ ...store120, amount: -150 })],
      usual: [d({ amount: -400 }), d({ ...store117, amount: -400 }), d({ ...store120, amount: -400 })],
    }),
  );
  // $30,000 of sales across the week for 104, so its $900 is 3.00% of sales.
  store.dispatch(setStoreSales({ key: "k", byStore: { "104|104": { "2026-11-23": { net: 30000, qty: 1 } } } }));
  store.dispatch(setSelectedStoreId(104));
  store.dispatch(setSelectedStoreNumber("104"));
  return store;
};

describe("Loss Prevention's Compare tab", () => {
  beforeAll(() => {
    Element.prototype.scrollTo = vi.fn();
  });

  it("lists every other store, the one furthest from the open store's drift first", () => {
    render(
      <Provider store={opened()}>
        <CompareTab />
      </Provider>,
    );
    expect(screen.getByText(/\+350\.00% on its usual/)).toBeTruthy();
    expect(screen.getByText(/3\.00% of sales/)).toBeTruthy();
    const rows = screen.getAllByTitle(/^Compare 104 Oakdale against/).map((r) => r.title.replace(/^Compare 104 Oakdale against /, ""));
    expect(rows).toEqual(["120 Hillcrest, type by type", "117 Riverside, type by type"]);
    expect(screen.getByText("+375.00 pts")).toBeTruthy();
  });

  it("makes the picked store the counterpart and lands on Types", () => {
    const store = opened();
    render(
      <Provider store={store}>
        <CompareTab />
      </Provider>,
    );
    fireEvent.click(screen.getByTitle("Compare 104 Oakdale against 117 Riverside, type by type"));
    const s = store.getState().dev.lossPrevention;
    expect(s.counterpart).toEqual({ storeid: 117, storeNumber: "117", storeName: "117 Riverside" });
    expect(s.storeTab).toBe("types");
  });

  it("is offered only on a search of more than one store", () => {
    const { rerender } = render(
      <Provider store={opened()}>
        <StoreTabs hasGroup />
      </Provider>,
    );
    expect(screen.getByText("Compare")).toBeTruthy();
    rerender(
      <Provider store={opened()}>
        <StoreTabs hasGroup={false} />
      </Provider>,
    );
    expect(screen.queryByText("Compare")).toBeNull();
  });
});

describe("the Compare gaps", () => {
  it("print points on vs usual, and points of sales or per 1k on the rate", () => {
    expect(pctGapText(216.99)).toBe("+216.99 pts");
    expect(pctGapText(-29.84)).toBe("−29.84 pts");
    expect(pctGapText(null)).toBe("—");
    expect(rateGapText(0.87, "amount")).toBe("+0.87 pts");
    expect(rateGapText(-1.25, "qty")).toBe("−1.3 per 1k");
  });
});
