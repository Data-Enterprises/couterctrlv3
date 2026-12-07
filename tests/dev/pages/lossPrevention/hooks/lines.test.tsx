import { beforeEach, describe, expect, it, vi } from "vitest";
import { renderHook, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { Provider } from "react-redux";
import { setupStore } from "@/store";
import { setCounterpart, setSearchedScope } from "@/features/dev/devLossPreventionSlice";
import { storeLinesKey, useCounterpartLines, useStoreLines } from "@/pages/lossPrevention/dev/hooks/lines";

const load = vi.fn();
vi.mock("@/utils/exceptionLinesLoad", () => ({
  loadWeekExceptions: (...args: unknown[]) => load(...args),
}));

const searched = () => {
  const store = setupStore();
  store.dispatch(setSearchedScope({ singleDate: "11/29/2026", type: "Store", lastStore: 104, lastGroup: 0 }));
  return store;
};

const hookFor = (store: ReturnType<typeof setupStore>, storeId: number, storeNumber: string) =>
  renderHook(({ id, num }) => useStoreLines(id, num), {
    initialProps: { id: storeId, num: storeNumber },
    wrapper: ({ children }: { children: ReactNode }) => <Provider store={store}>{children}</Provider>,
  });

describe("the open store's exception lines", () => {
  beforeEach(() => load.mockReset());

  it("reads the searched week and the two weeks before, for that store location", async () => {
    load.mockImplementation((_u, _t, _id, _n, start: string) =>
      Promise.resolve(start === "2026-11-23" ? [{ sale_id: "w" }] : [{ sale_id: "u1" }, { sale_id: "u2" }]),
    );
    const store = searched();
    const { result } = hookFor(store, 104, "104");
    await waitFor(() => expect(result.current.week).toHaveLength(1));
    expect(result.current.usual).toHaveLength(2);
    expect(load.mock.calls.map((c) => c.slice(2))).toEqual([
      [104, "104", "2026-11-23", "2026-11-29"],
      [104, "104", "2026-11-09", "2026-11-22"],
    ]);
    expect(store.getState().dev.lossPrevention.storeLines?.key).toBe(storeLinesKey(104, "104", "2026-11-23"));
  });

  it("doesn't read again for the same store and week", async () => {
    load.mockResolvedValue([]);
    const store = searched();
    const first = hookFor(store, 104, "104");
    await waitFor(() => expect(store.getState().dev.lossPrevention.storeLines).not.toBeNull());
    first.unmount();
    hookFor(store, 104, "104");
    expect(load).toHaveBeenCalledTimes(2);
  });

  it("reads again when a different store opens, and drops the first store's late answer", async () => {
    let releaseFirst: (v: unknown[]) => void = () => {};
    load
      .mockImplementationOnce(() => new Promise((r) => { releaseFirst = r; }))
      .mockImplementationOnce(() => Promise.resolve([]))
      .mockImplementation(() => Promise.resolve([{ sale_id: "second" }]));
    const store = searched();
    const { result, rerender } = hookFor(store, 104, "104");
    rerender({ id: 117, num: "117" });
    await waitFor(() => expect(result.current.week).toHaveLength(1));
    releaseFirst([{ sale_id: "late" }]);
    await new Promise((r) => setTimeout(r, 0));
    expect(store.getState().dev.lossPrevention.storeLines?.key).toBe(storeLinesKey(117, "117", "2026-11-23"));
  });

  it("sends one read when the panel and a tab ask for the same store together", async () => {
    load.mockResolvedValue([{ sale_id: "w" }]);
    const store = searched();
    const panel = hookFor(store, 104, "104");
    const tab = hookFor(store, 104, "104");
    await waitFor(() => expect(tab.result.current.week).toHaveLength(1));
    expect(panel.result.current.week).toHaveLength(1);
    expect(load).toHaveBeenCalledTimes(2);
  });

  it("keeps loading the store on screen when the last one's rail is gone and its answer comes late", async () => {
    const release: Record<string, (v: unknown[]) => void> = {};
    load.mockImplementation((_u, _t, id: number, _n, start: string) => new Promise((r) => { release[`${id}|${start}`] = r; }));
    const store = searched();
    const first = hookFor(store, 104, "104");
    expect(first.result.current.loading).toBe(true);
    first.unmount();
    const second = hookFor(store, 117, "117");
    release["104|2026-11-23"]([{ sale_id: "late" }]);
    release["104|2026-11-09"]([]);
    await new Promise((r) => setTimeout(r, 0));
    // Not an empty 117: still reading it.
    expect(second.result.current.loading).toBe(true);
    expect(store.getState().dev.lossPrevention.storeLines).toBeNull();
    release["117|2026-11-23"]([{ sale_id: "w" }]);
    release["117|2026-11-09"]([]);
    await waitFor(() => expect(second.result.current.week).toEqual([{ sale_id: "w" }]));
    expect(second.result.current.loading).toBe(false);
  });

  it("says when the read fails, rather than showing an empty week", async () => {
    load.mockRejectedValue(new Error("Exceptions could not be read"));
    const store = searched();
    const { result } = hookFor(store, 104, "104");
    await waitFor(() => expect(result.current.error).toBe("Exceptions could not be read"));
    expect(result.current.loading).toBe(false);
  });
});

describe("the counterpart's exception lines", () => {
  beforeEach(() => load.mockReset());

  const counterpartHook = (store: ReturnType<typeof setupStore>) =>
    renderHook(() => useCounterpartLines(), {
      wrapper: ({ children }: { children: ReactNode }) => <Provider store={store}>{children}</Provider>,
    });

  it("reads nothing without a counterpart", () => {
    const { result } = counterpartHook(searched());
    expect(load).not.toHaveBeenCalled();
    expect(result.current.week).toEqual([]);
  });

  it("reads the counterpart's week and two weeks before, beside the open store's", async () => {
    load.mockImplementation((_u, _t, _id, _n, start: string) => Promise.resolve(start === "2026-11-23" ? [{ sale_id: "w" }] : []));
    const store = searched();
    store.dispatch(setCounterpart({ storeid: 117, storeNumber: "117", storeName: "IGA 10" }));
    const { result } = counterpartHook(store);
    await waitFor(() => expect(result.current.week).toHaveLength(1));
    expect(load.mock.calls.map((c) => c.slice(2, 4))).toEqual([
      [117, "117"],
      [117, "117"],
    ]);
    expect(store.getState().dev.lossPrevention.counterpartLines?.key).toBe(storeLinesKey(117, "117", "2026-11-23"));
    expect(store.getState().dev.lossPrevention.storeLines).toBeNull();
  });
});
