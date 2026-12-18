import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { Provider } from "react-redux";
import { setupStore } from "@/store";
import { setCounterpart } from "@/features/dev/devSalesLedgerSlice";
import StorePopupTabs from "@/pages/sales/dev/storePanel/components/StorePopupTabs";

/*
 * Sales' store panel tabs: Compare only on a group search, and only the tabs
 * that compare while a counterpart is chosen, as Loss Prevention does.
 */

const tabs = () => screen.getAllByRole("button").map((b) => b.textContent);

describe("Sales' store panel tabs", () => {
  it("offer Compare only on a group search", () => {
    const { rerender } = render(
      <Provider store={setupStore()}>
        <StorePopupTabs hasGroup />
      </Provider>,
    );
    expect(tabs()).toEqual(["Summary", "Sub depts", "Compare", "Hourly", "Top 200", "EVOH"]);
    rerender(
      <Provider store={setupStore()}>
        <StorePopupTabs hasGroup={false} />
      </Provider>,
    );
    expect(tabs()).toEqual(["Summary", "Sub depts", "Hourly", "Top 200", "EVOH"]);
  });

  it("show only the tabs that compare while a counterpart is chosen", () => {
    const store = setupStore();
    store.dispatch(setCounterpart({ storeid: 117, storeNumber: "117", storeName: "117 Riverside" }));
    render(
      <Provider store={store}>
        <StorePopupTabs hasGroup />
      </Provider>,
    );
    expect(tabs()).toEqual(["Sub depts", "Compare", "Hourly", "Top 200"]);
  });
});
