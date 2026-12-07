import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { Provider } from "react-redux";
import { setupStore } from "@/store";
import { setSaleTypes, setSearchedScope, setTypeTotals } from "@/features/dev/devLossPreventionSlice";
import GroupSharePanel from "@/pages/lossPrevention/dev/group/GroupSharePanel";
import { searchKeyOf } from "@/pages/lossPrevention/dev/hooks/totals";
import type { CashierDetails } from "@/interfaces";

/*
 * The group view: each store's share of the group's exceptions against the
 * share it usually takes, a larger share the bad direction, with the rail's
 * questions read from the picked store's own lines.
 */

vi.mock("@/api/lossPrevention", () => ({
  getCashierDetails: () => Promise.resolve({ data: { error: 0, sales: [] } }),
}));
vi.mock("@/utils/exceptionLinesLoad", () => ({
  loadWeekExceptions: () => Promise.resolve([]),
}));
vi.mock("@/components/toasts/hooks/useToast", () => ({
  useToast: () => ({ error: vi.fn(), warn: vi.fn(), success: vi.fn() }),
}));

const d = (store: string, amount: number): CashierDetails => ({
  transaction_count: 1, total_items: 1, amount, qty: 1, avg_item_amount: 0, avg_item_qty: 0, weight: 0,
  sale_type: "Refunded", storeid: Number(store), store_number: store, store_name: `${store} Store`, sale_date: "",
  cashier_count: 1, average_dollars: 0, average_qty: 0,
});

const loaded = () => {
  const store = setupStore();
  store.dispatch(setSearchedScope({ singleDate: "11/29/2026", type: "Group", lastStore: 0, lastGroup: 3 }));
  store.dispatch(setSaleTypes([{ sale_type: "Refunded" }]));
  store.dispatch(
    setTypeTotals({
      key: searchKeyOf({ useGroups: 1, searchValue: 3, lpStart: "2026-11-23" }),
      // 104 took 75% of the group's exceptions against a usual 50%.
      week: [d("104", -750), d("117", -250)],
      usual: [d("104", -1000), d("117", -1000)],
    }),
  );
  return store;
};

describe("Loss Prevention's group view", () => {
  it("shows each store's share against its usual share, a larger share first, with the tiles", async () => {
    render(
      <Provider store={loaded()}>
        <GroupSharePanel onOpenStore={vi.fn()} />
      </Provider>,
    );
    expect(screen.getByText("Share of group exceptions")).toBeTruthy();
    expect(screen.getByText("Larger share (1)")).toBeTruthy();
    expect(screen.getByText("Smaller share (1)")).toBeTruthy();
    expect(screen.getAllByText("75.0%").length).toBeGreaterThan(0);
    expect(screen.getByText("+25.0 pts")).toBeTruthy();
    expect(screen.getByText("Stores counted")).toBeTruthy();
    // The rail opens on the store whose share grew, and answers once its lines are read.
    await waitFor(() => expect(screen.getByText("Is this new?")).toBeTruthy());
  });

  it("opens the picked store on its Compare tab", async () => {
    const onOpenStore = vi.fn();
    const store = loaded();
    render(
      <Provider store={store}>
        <GroupSharePanel onOpenStore={onOpenStore} />
      </Provider>,
    );
    fireEvent.click(screen.getByText("Open Store Comparison"));
    expect(onOpenStore).toHaveBeenCalledWith(expect.objectContaining({ key: "104|104" }));
    expect(store.getState().dev.lossPrevention.storeTab).toBe("compare");
  });
});
