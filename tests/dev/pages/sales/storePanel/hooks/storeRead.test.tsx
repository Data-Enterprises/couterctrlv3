import { beforeEach, describe, expect, it, vi } from "vitest";
import { act, renderHook } from "@testing-library/react";
import type { ReactNode } from "react";
import { Provider } from "react-redux";
import { setupStore } from "@/store";
import { reQueryLedger, setSearchedDate } from "@/features/dev/devSalesLedgerSlice";
import { useDayScopedSales, useStorePanelFetch } from "@/pages/sales/dev/storePanel/hooks";
import type { StoreSelection } from "@/interfaces";

/*
 * The store panel's rows belong to the store whose name is over them. Reads
 * come back in any order, and a reader can be on another store, or another
 * week, by the time one does.
 */

interface Wait {
  id: number;
  start: string;
  ok: (rows?: boolean) => void;
  fail: () => void;
}
const net = vi.hoisted(() => ({ waits: [] as Wait[] }));
const read = vi.hoisted(() => (id: number, start: string) =>
  new Promise((resolve, reject) => {
    net.waits.push({
      id,
      start,
      ok: (rows = true) =>
        resolve({ data: { error: 0, subs: rows ? [{ storeid: id, store_number: String(id), sale_date: start }] : [] } }),
      fail: () => reject(new Error("timeout")),
    });
  }));
const toastError = vi.hoisted(() => vi.fn());
vi.mock("@/components/toasts/hooks/useToast", () => ({ useToast: () => ({ error: toastError }) }));
vi.mock("@/api/sales", async (orig) => ({
  ...(await orig<object>()),
  getHourly: (_u: string, _t: string, start: string, _e: string, _g: number, id: number) => read(id, start),
}));
vi.mock("@/api/salesReads", async (orig) => ({
  ...(await orig<object>()),
  getSubDeptDailySales: (_u: string, _t: string, _env: string, start: string, _e: string, _g: number, id: number) => read(id, start),
}));

const selection = (id: number): StoreSelection =>
  ({ storeId: id, storeNumber: String(id), storeName: `Store ${id}`, storeNumbersForId: [String(id)], days: [] }) as unknown as StoreSelection;

const openPanel = (id: number, store = setupStore(), week = "11/08/2026") => {
  store.dispatch(setSearchedDate(week));
  const view = renderHook(
    ({ id }) => {
      useDayScopedSales();
      return useStorePanelFetch(selection(id));
    },
    {
      initialProps: { id },
      wrapper: ({ children }: { children: ReactNode }) => <Provider store={store}>{children}</Provider>,
    },
  );
  return { store, ...view, open: (next: number) => view.rerender({ id: next }) };
};

const settle = (pick: (w: Wait) => boolean, how: (w: Wait) => void) =>
  act(async () => {
    net.waits.filter(pick).forEach(how);
    await new Promise((r) => setTimeout(r, 0));
  });
const land = (id: number) => settle((w) => w.id === id, (w) => w.ok());

/** Whose rows the panel holds: every live set, and the departments drawn from them. */
const rowsOf = (store: ReturnType<typeof setupStore>) => {
  const { salesLedger: l, sales } = store.getState().dev;
  const ids = [l.rawSubs, l.rawLWSubs, l.rawLYSubs, l.rawHourly, l.rawLWHourly, l.rawLYHourly, sales.subSales]
    .flat()
    .map((r) => r.storeid);
  return [...new Set(ids)];
};

beforeEach(async () => {
  // Finish anything a test left out, so its store is not still in the air.
  await settle(() => true, (w) => w.ok());
  net.waits.length = 0;
});

describe("the store panel's rows", () => {
  it("stay the open store's when the one left behind lands late", async () => {
    const p = openPanel(1);
    await land(1);
    p.open(2);
    p.open(1);
    expect(p.result.current).toBe(false);
    await land(2);
    expect(rowsOf(p.store)).toEqual([1]);
    // The late read is kept, so store 2 opens without asking again.
    p.open(2);
    expect(net.waits).toHaveLength(12);
    expect(rowsOf(p.store)).toEqual([2]);
  });

  it("wait for the open store when another lands first", async () => {
    const p = openPanel(1);
    p.open(2);
    await land(1);
    expect(p.result.current).toBe(true);
    expect(rowsOf(p.store)).toEqual([]);
    await land(2);
    expect(p.result.current).toBe(false);
    expect(rowsOf(p.store)).toEqual([2]);
  });

  it("are picked up by a store come back to before it answered, asked for once", async () => {
    const p = openPanel(1);
    p.open(2);
    p.open(1);
    await land(2);
    expect(p.result.current).toBe(true);
    await land(1);
    expect(rowsOf(p.store)).toEqual([1]);
    expect(net.waits).toHaveLength(12);
  });

  it("are never the last store's when the open one has none", async () => {
    const p = openPanel(1);
    await land(1);
    p.open(2);
    await settle((w) => w.id === 2, (w) => w.ok(false));
    expect(p.result.current).toBe(false);
    expect(rowsOf(p.store)).toEqual([]);
  });

  it("are not the last store's when the open one could not be read, and it is asked for again", async () => {
    const p = openPanel(1);
    await land(1);
    p.open(2);
    await settle((w) => w.id === 2, (w) => w.fail());
    expect(p.result.current).toBe(false);
    expect(rowsOf(p.store)).toEqual([]);
    expect(toastError).toHaveBeenCalledWith("Could not read Store 2's sales");
    p.open(1);
    p.open(2);
    expect(net.waits).toHaveLength(18);
  });

  it("are the searched week's, not the last search's landing late", async () => {
    const p = openPanel(1);
    p.unmount();
    p.store.dispatch(reQueryLedger());
    const next = openPanel(1, p.store, "11/15/2026");
    await settle((w) => w.start < "2026-11-03", (w) => w.ok());
    expect(next.result.current).toBe(true);
    await land(1);
    expect(next.store.getState().dev.salesLedger.rawSubs.map((r) => r.sale_date)).toEqual(["2026-11-09"]);
  });

  it("show each read as it lands, before the other five are in", async () => {
    const p = openPanel(1);
    await settle((w) => w.id === 1 && w.start === "2026-11-02", (w) => w.ok());
    const { salesLedger: l } = p.store.getState().dev;
    expect(l.rawSubs.map((r) => r.storeid)).toEqual([1]);
    expect(l.rawHourly.map((r) => r.storeid)).toEqual([1]);
    expect(l.rawLWSubs).toEqual([]);
    expect(l.storeRead.parts.rawSubs).toBe("ready");
    expect(l.storeRead.parts.rawLYHourly).toBe("loading");
    expect(p.result.current).toBe(true);
    expect(l.storeCache).toEqual({});
    await land(1);
    expect(p.result.current).toBe(false);
    expect(Object.keys(p.store.getState().dev.salesLedger.storeCache)).toHaveLength(1);
  });

  it("mark only the read that failed, with one toast for the store", async () => {
    toastError.mockClear();
    const p = openPanel(1);
    await settle((w) => w.id === 1 && w.start === "2026-11-02", (w) => w.fail());
    await land(1);
    const { parts } = p.store.getState().dev.salesLedger.storeRead;
    expect(parts.rawSubs).toBe("error");
    expect(parts.rawHourly).toBe("error");
    expect(parts.rawLWSubs).toBe("ready");
    expect(p.result.current).toBe(false);
    expect(toastError).toHaveBeenCalledTimes(1);
  });
});
