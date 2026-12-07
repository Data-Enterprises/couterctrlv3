import { beforeEach, describe, expect, it, vi } from "vitest";
import { renderHook, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { Provider } from "react-redux";
import { setupStore } from "@/store";
import { setSaleTypes, setSearchedScope, setTypeFilter, setTypeTotals } from "@/features/dev/devLossPreventionSlice";
import { searchKeyOf, useGroupDays, useStoreSignals, useTypeTotals } from "@/pages/lossPrevention/dev/hooks/totals";
import type { CashierDetails } from "@/interfaces";

const details = vi.fn();
vi.mock("@/api/lossPrevention", () => ({
  getCashierDetails: (...args: unknown[]) => details(...args),
}));
vi.mock("@/components/toasts/hooks/useToast", () => ({
  useToast: () => ({ error: vi.fn(), warn: vi.fn(), success: vi.fn() }),
}));

const d = (over: Partial<CashierDetails>): CashierDetails => ({
  transaction_count: 1, total_items: 1, amount: -10, qty: 1, avg_item_amount: 0, avg_item_qty: 0, weight: 0,
  sale_type: "Refunded", storeid: 104, store_number: "104", store_name: "104 Oakdale", sale_date: "",
  cashier_count: 1, average_dollars: 0, average_qty: 0, ...over,
});

const searched = () => {
  const store = setupStore();
  store.dispatch(setSearchedScope({ singleDate: "11/29/2026", type: "Group", lastStore: 0, lastGroup: 3 }));
  store.dispatch(setSaleTypes([{ sale_type: "Refunded" }, { sale_type: "Voided" }, { sale_type: "Tender" }]));
  return store;
};

const wrap = (store: ReturnType<typeof setupStore>) => ({
  wrapper: ({ children }: { children: ReactNode }) => <Provider store={store}>{children}</Provider>,
});

describe("Loss Prevention's store totals", () => {
  beforeEach(() => details.mockReset());

  it("reads every exception type once for the week and the two weeks before, leaving tenders out", async () => {
    details.mockResolvedValue({ data: { error: 0, sales: [d({})] } });
    const store = searched();
    renderHook(() => useTypeTotals(), wrap(store));
    await waitFor(() => expect(store.getState().dev.lossPrevention.typeTotals).not.toBeNull());
    expect(details.mock.calls.map((c) => [c[2], c[3], c[7]])).toEqual([
      ["2026-11-23", "2026-11-29", ["Refunded", "Voided"]],
      ["2026-11-09", "2026-11-22", ["Refunded", "Voided"]],
    ]);
  });

  it("reads 'No records returned' as an empty week", async () => {
    details.mockResolvedValue({ data: { error: 1, msg: "No records returned" } });
    const store = searched();
    renderHook(() => useTypeTotals(), wrap(store));
    await waitFor(() => expect(store.getState().dev.lossPrevention.typeTotals?.week).toEqual([]));
  });

  it("reads each of the 21 days once for the group's day cards, only while asked", async () => {
    details.mockResolvedValue({ data: { error: 0, sales: [] } });
    const store = searched();
    const { rerender } = renderHook(({ on }) => useGroupDays(on), { initialProps: { on: false }, ...wrap(store) });
    expect(details).not.toHaveBeenCalled();
    rerender({ on: true });
    await waitFor(() => expect(store.getState().dev.lossPrevention.groupDays).not.toBeNull());
    expect(details).toHaveBeenCalledTimes(21);
    expect(Object.keys(store.getState().dev.lossPrevention.groupDays!.byDay)).toHaveLength(21);
  });

  it("grades the stores on the picked type, worst first", () => {
    const store = searched();
    const key = searchKeyOf({ useGroups: 1, searchValue: 3, lpStart: "2026-11-23" });
    store.dispatch(
      setTypeTotals({
        key,
        week: [d({ amount: -60, sale_type: "Refunded" }), d({ store_number: "105", store_name: "105 Lakeside", amount: -10, sale_type: "Voided" })],
        usual: [d({ amount: -40, sale_type: "Refunded" }), d({ store_number: "105", store_name: "105 Lakeside", amount: -40, sale_type: "Voided" })],
      }),
    );
    const all = renderHook(() => useStoreSignals(), wrap(store)).result.current;
    expect(all.rows.map((r) => [r.label, r.grade])).toEqual([
      ["104 Oakdale", "critical"],
      ["105 Lakeside", "healthy"],
    ]);
    expect(all.threshold).toBe(5);
    store.dispatch(setTypeFilter("Voided"));
    const voids = renderHook(() => useStoreSignals(), wrap(store)).result.current;
    expect(voids.rows.map((r) => r.label)).toEqual(["105 Lakeside"]);
  });
});
