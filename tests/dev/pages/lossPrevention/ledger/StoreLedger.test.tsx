import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { Provider } from "react-redux";
import { setupStore } from "@/store";
import { setSaleTypes, setSearchedScope, setTypeTotals } from "@/features/dev/devLossPreventionSlice";
import StoreLedger from "@/pages/lossPrevention/dev/ledger/StoreLedger";
import { searchKeyOf } from "@/pages/lossPrevention/dev/hooks/totals";
import type { CashierDetails } from "@/interfaces";

/*
 * The store list: every store graded against its usual week on the picked
 * exception type, worst first, with the Crit / Watch / OK chips.
 */

vi.mock("@/components-dev/PageInfoButton", () => ({ default: () => null }));

const d = (over: Partial<CashierDetails>): CashierDetails => ({
  transaction_count: 1, total_items: 1, amount: -10, qty: 1, avg_item_amount: 0, avg_item_qty: 0, weight: 0,
  sale_type: "Refunded", storeid: 104, store_number: "104", store_name: "104 Oakdale", sale_date: "",
  cashier_count: 1, average_dollars: 0, average_qty: 0, ...over,
});

const loaded = () => {
  const store = setupStore();
  store.dispatch(setSearchedScope({ singleDate: "11/29/2026", type: "Group", lastStore: 0, lastGroup: 3 }));
  store.dispatch(setSaleTypes([{ sale_type: "Refunded" }, { sale_type: "Voided" }]));
  store.dispatch(
    setTypeTotals({
      key: searchKeyOf({ useGroups: 1, searchValue: 3, lpStart: "2026-11-23" }),
      week: [
        d({ amount: -900, transaction_count: 9, sale_type: "Refunded" }),
        d({ amount: -100, transaction_count: 1, sale_type: "Voided" }),
        d({ storeid: 117, store_number: "117", store_name: "117 Riverside", amount: -100, sale_type: "Voided" }),
      ],
      usual: [
        d({ amount: -400, transaction_count: 4, sale_type: "Refunded" }),
        d({ amount: -200, transaction_count: 2, sale_type: "Voided" }),
        d({ storeid: 117, store_number: "117", store_name: "117 Riverside", amount: -400, sale_type: "Voided" }),
      ],
    }),
  );
  return store;
};

const renderLedger = (store: ReturnType<typeof setupStore>, onStoreSelect = vi.fn()) =>
  render(
    <Provider store={store}>
      <StoreLedger onStoreSelect={onStoreSelect} onOpenSearch={vi.fn()} />
    </Provider>,
  );

describe("Loss Prevention's store list", () => {
  it("grades every store against its usual week on all types, worst first, with its leading type", () => {
    renderLedger(loaded());
    const rows = screen.getAllByRole("button").filter((b) => /Oakdale|Riverside/.test(b.textContent ?? ""));
    expect(rows.map((r) => r.textContent)).toEqual([
      expect.stringContaining("104 Oakdale"),
      expect.stringContaining("117 Riverside"),
    ]);
    // 104: $1,000 against a usual $300.
    expect(within(rows[0]).getByText("+233.33%")).toBeTruthy();
    expect(within(rows[0]).getByText(/mostly Refunded/)).toBeTruthy();
    // 117: $100 against a usual $200, down.
    expect(within(rows[1]).getByText("-50.00%")).toBeTruthy();
    expect(screen.getByText("Crit (1)")).toBeTruthy();
    expect(screen.getByText("OK (1)")).toBeTruthy();
  });

  it("re-grades on one type when it is picked", () => {
    const store = loaded();
    renderLedger(store);
    fireEvent.click(screen.getByText("All exceptions"));
    fireEvent.click(screen.getByText("Voided"));
    expect(store.getState().dev.lossPrevention.typeFilter).toBe("Voided");
    // 104's voids: $100 against a usual $100, level.
    expect(screen.getAllByText("+0.00%").length).toBeGreaterThan(0);
    expect(screen.queryByText(/mostly/)).toBeNull();
  });

  it("switches between amount and qty", () => {
    const store = loaded();
    renderLedger(store);
    fireEvent.click(screen.getByText("Qty"));
    expect(store.getState().dev.lossPrevention.metric).toBe("qty");
    fireEvent.click(screen.getByText("Amount"));
    expect(store.getState().dev.lossPrevention.metric).toBe("amount");
  });

  it("narrows to one grade with its chip", () => {
    renderLedger(loaded());
    fireEvent.click(screen.getByText("Crit (1)"));
    expect(screen.queryByText("117 Riverside")).toBeNull();
    expect(screen.getByText("104 Oakdale")).toBeTruthy();
  });

  it("opens a store with a click", () => {
    const onStoreSelect = vi.fn();
    renderLedger(loaded(), onStoreSelect);
    fireEvent.click(screen.getByText("117 Riverside"));
    expect(onStoreSelect).toHaveBeenCalledWith(expect.objectContaining({ key: "117|117" }));
  });
});
