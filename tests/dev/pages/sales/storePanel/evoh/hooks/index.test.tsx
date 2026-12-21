import { beforeEach, describe, expect, it, vi } from "vitest";
import { act, renderHook, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { Provider } from "react-redux";
import { setupStore } from "@/store";
import { setLedgerSelection, setSearchedDate } from "@/features/dev/devSalesLedgerSlice";
import { useEvohReader, useEvohWeek } from "@/pages/sales/dev/storePanel/evoh/hooks";
import type { StoreSelection } from "@/interfaces";

/* The EVOH tab's read: the week's items, then their last 14 days. */

const api = vi.hoisted(() => ({ day: vi.fn(), moved: vi.fn() }));
vi.mock("@/pages/sales/dev/storePanel/summary/utils/recapLoad", async (orig) => ({ ...(await orig<object>()), loadDayItems: api.day }));
vi.mock("@/pages/sales/dev/storePanel/utils/movement", async (orig) => ({ ...(await orig<object>()), fetchMovements: api.moved }));

const soda = { code: "7", name: "Soda", subDeptId: 1, subDeptName: "Drinks", units: 2, pounds: 0, net: 6, cogs: 4, costed: 2, vendors: [] };
const setup = (numbers = ["12"], id = 12) => {
  const store = setupStore();
  store.dispatch(setSearchedDate("12/12/2026"));
  store.dispatch(setLedgerSelection({ storeId: id, storeNumber: numbers[0], storeName: "S", storeNumbersForId: numbers, days: [] } as unknown as StoreSelection));
  const wrapper = ({ children }: { children: ReactNode }) => <Provider store={store}>{children}</Provider>;
  return { store, wrapper };
};

beforeEach(() => {
  api.day.mockReset().mockResolvedValue([soda]);
  api.moved.mockReset().mockImplementation(async (_s, _c, _n, onPart) => {
    onPart?.();
    onPart?.();
    return new Map([["7", { weighed: false, movement: { days: 14, start: "", received: 30, sold: 20, net: 10, deliveries: 1 } }]]);
  });
});

describe("reading a store's week on hand", () => {
  it("reads the seven days once, then their 14 days, and keeps the answer", async () => {
    const { store, wrapper } = setup();
    const { result, unmount } = renderHook(() => useEvohWeek(), { wrapper });
    expect(result.current).toMatchObject({ status: "loading", steps: 9 });
    await waitFor(() => expect(result.current.status).toBe("ready"));
    expect(result.current.rows[0]).toMatchObject({ code: "7", count: 10, cost: 2, value: 20, price: 3 });
    expect(api.day).toHaveBeenCalledTimes(7);
    expect(api.moved.mock.calls[0].slice(1, 3)).toEqual([["7"], null]);
    unmount();
    expect(renderHook(() => useEvohWeek(), { wrapper }).result.current.status).toBe("ready");
    expect(api.moved).toHaveBeenCalledTimes(1);
    expect(store.getState().dev.salesCache.evohOrder).toEqual(["12__12__2026-12-12"]);
  });

  it("keeps to the open store where two share an id", async () => {
    const { wrapper } = setup(["369", "370"], 685);
    const { result } = renderHook(() => useEvohWeek(), { wrapper });
    await waitFor(() => expect(result.current.status).toBe("ready"));
    expect(api.moved.mock.calls[0][2]).toBe("369");
  });

  it("joins a read already out, and hears how far it is", async () => {
    let finish: (v: unknown[]) => void = () => {};
    api.day.mockImplementation((_u, _t, _s, _n, date: string) =>
      date === "2026-12-12" ? new Promise((done) => { finish = done; }) : Promise.resolve([soda]));
    const { wrapper } = setup(["13"], 13);
    const first = renderHook(() => useEvohWeek(), { wrapper });
    await waitFor(() => expect(first.result.current.step).toBe(6));
    first.unmount();
    const again = renderHook(() => useEvohWeek(), { wrapper });
    expect(again.result.current).toMatchObject({ status: "loading", step: 6 });
    await act(async () => finish([soda]));
    await waitFor(() => expect(again.result.current.status).toBe("ready"));
    expect(api.day).toHaveBeenCalledTimes(7);
  });

  it("fails whole when one day fails, and tries again when asked", async () => {
    api.day.mockRejectedValueOnce(new Error("down"));
    const { wrapper } = setup(["14"], 14);
    const { result } = renderHook(() => useEvohWeek(), { wrapper });
    await waitFor(() => expect(result.current.status).toBe("error"));
    expect(result.current.rows).toEqual([]);
    expect(api.moved).not.toHaveBeenCalled();
    act(() => result.current.retry());
    await waitFor(() => expect(result.current.status).toBe("ready"));
  });

  it("answers the export from what the tab already read", async () => {
    const { wrapper } = setup(["15"], 15);
    const tab = renderHook(() => useEvohWeek(), { wrapper });
    await waitFor(() => expect(tab.result.current.status).toBe("ready"));
    const { result } = renderHook(() => useEvohReader(), { wrapper });
    await expect(result.current.read()).resolves.toHaveLength(1);
    expect(api.moved).toHaveBeenCalledTimes(1);
  });
});
