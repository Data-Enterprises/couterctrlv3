import { StrictMode, type ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { act, renderHook, waitFor } from "@testing-library/react";
import { Provider } from "react-redux";
import { setupStore } from "@/store";
import { resetCashierSlice, setSearchedScope } from "@/features/dev/devLossPreventionSlice";
import { useStoreSales } from "@/pages/lossPrevention/dev/hooks/sales";

/*
 * The sales read behind the exception rates: one read per search, kept in the
 * slice, sent once even under StrictMode.
 */

const read = vi.fn();
vi.mock("@/api/salesReads", () => ({
  getStoreDailySales: (...args: unknown[]) => read(...args),
}));

const searched = () => {
  const store = setupStore();
  store.dispatch(setSearchedScope({ singleDate: "11/29/2026", type: "Group", lastStore: 0, lastGroup: 700 }));
  return store;
};

const strict = (store: ReturnType<typeof setupStore>) => ({
  wrapper: ({ children }: { children: ReactNode }) => (
    <StrictMode>
      <Provider store={store}>{children}</Provider>
    </StrictMode>
  ),
});

describe("the sales read for the rates", () => {
  beforeEach(() => read.mockReset());

  it("reads the group's three weeks once, even under StrictMode, and keeps them by store and day", async () => {
    read.mockResolvedValue({ data: { error: 0, sales: [{ storeid: 104, store_number: "104", sale_date: "2026-11-23", net_sales: 900, qty: 30 }] } });
    const store = searched();
    renderHook(() => useStoreSales(), strict(store));
    await waitFor(() => expect(store.getState().dev.lossPrevention.storeSales).not.toBeNull());
    expect(read).toHaveBeenCalledTimes(1);
    expect(read.mock.calls[0].slice(3)).toEqual(["2026-11-09", "2026-11-29", 1, 700]);
    expect(store.getState().dev.lossPrevention.storeSales?.byStore["104|104"]["2026-11-23"]).toEqual({ net: 900, qty: 30 });
  });

  it("reads again when the same store and week are searched again, which empties the slice", async () => {
    read.mockResolvedValue({ data: { error: 0, sales: [{ storeid: 104, store_number: "104", sale_date: "2026-11-23", net_sales: 900, qty: 30 }] } });
    const store = searched();
    renderHook(() => useStoreSales(), strict(store));
    await waitFor(() => expect(store.getState().dev.lossPrevention.storeSales).not.toBeNull());
    act(() => {
      store.dispatch(resetCashierSlice());
      store.dispatch(setSearchedScope({ singleDate: "11/29/2026", type: "Group", lastStore: 0, lastGroup: 700 }));
    });
    await waitFor(() => expect(store.getState().dev.lossPrevention.storeSales?.byStore["104|104"]).toBeTruthy());
    expect(read).toHaveBeenCalledTimes(2);
  });

  it("leaves the rates blank when the read fails", async () => {
    read.mockRejectedValue(new Error("down"));
    const store = searched();
    renderHook(() => useStoreSales(), strict(store));
    await waitFor(() => expect(store.getState().dev.lossPrevention.storeSales).not.toBeNull());
    expect(store.getState().dev.lossPrevention.storeSales?.byStore).toEqual({});
    expect(store.getState().dev.lossPrevention.loadingStoreSales).toBe(false);
  });
});
