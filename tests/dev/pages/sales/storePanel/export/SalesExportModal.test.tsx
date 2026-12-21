import { beforeEach, describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { Provider } from "react-redux";
import { setupStore } from "@/store";
import { rememberEvoh } from "@/features/dev/devSalesCacheSlice";
import {
  cacheRecapExceptions,
  cacheRecapMix,
  landStorePart,
  openStoreRead,
  setCounterpart,
  setEvohView,
  setExportSubDeptItems,
  setExportSubDeptName,
  setLedgerSelection,
  setSearchedDate,
  setLedgerSelectedDate,
  setLedgerTab,
  setTopItems,
  type ExportSubDeptItem,
} from "@/features/dev/devSalesLedgerSlice";
import { setHourlySales, setPeriodSubSales, setSubSales } from "@/features/dev/devSalesSlice";
import { evohRow } from "@/pages/sales/dev/storePanel/evoh/utils";
import SalesExportModal from "@/pages/sales/dev/storePanel/export/SalesExportModal";
import type { HourlySale, StoreSelection, SubSale } from "@/interfaces";
import type { LedgerRowData } from "@/pages/sales/dev/interfaces";
import type { PopupPart } from "@/pages/sales/dev/storePanel/interfaces";

/* The store panel's export: what is ticked, what it still needs, and what is saved. */

const api = vi.hoisted(() => ({ save: vi.fn(), error: vi.fn(), top: vi.fn() }));
vi.mock("@/components/toasts/hooks/useToast", () => ({
  useToast: () => ({ error: api.error, warn: vi.fn(), success: vi.fn() }),
}));
vi.mock("@/utils/csvExport", async (orig) => ({ ...(await orig<object>()), downloadCsv: api.save }));
vi.mock("@/api/topItems", async (orig) => ({ ...(await orig<object>()), getTopItems: api.top }));

const sub = (date: string, name: string, net: number) =>
  ({
    sale_date: `${date}T00:00:00`,
    sub_department: name === "Dairy" ? 4 : 1,
    sub_department_description: name,
    net_sales: net,
    qty: 2,
    transaction_count: 1,
    total_tax: 1,
    weight: 0,
    store_number: "104",
  }) as unknown as SubSale;
const hour = (date: string, at: number, net: number) =>
  ({ sale_date: `${date}T00:00:00`, hour: at, net_sales: net, qty: 2, transactions: 3, basket_size_sales: 5, basket_size_qty: 1, avg_item_price: 2, store_number: "104" }) as unknown as HourlySale;
const PARTS: PopupPart[] = ["rawSubs", "rawLWSubs", "rawLYSubs", "rawHourly", "rawLWHourly", "rawLYHourly"];
const DAYS = ["2026-11-23", "2026-11-24"].map((d, i) => ({
  sale_date: `${d}T00:00:00`, twNet: 100 + i, twQty: 5, lwNet: 80, lyNet: null,
}));

const open = ({ day = null as string | null, landed = true, tab = "dailyrecap", other = false, close = vi.fn() } = {}) => {
  const store = setupStore();
  const put = store.dispatch;
  put(setSearchedDate("11/29/2026"));
  put(setLedgerSelection({ storeId: 104, storeNumber: "104", storeName: "104 Oakdale", storeNumbersForId: ["104"], days: DAYS } as unknown as StoreSelection));
  put(openStoreRead("104__104__2026-11-23"));
  if (landed)
    PARTS.forEach((part) =>
      put(landStorePart({
        key: "104__104__2026-11-23",
        part,
        rows: part === "rawSubs" ? [sub("2026-11-23", "Grocery", 60), sub("2026-11-24", "Dairy", 41)]
          : part === "rawLWSubs" ? [sub("2026-11-01", "Never matched", 999)]
          : part === "rawHourly" ? [hour("2026-11-23", 9, 60)] : [],
      })),
    );
  // What the panel narrows the rows to, as it does on screen.
  const subs = [sub("2026-11-23", "Grocery", 60), sub("2026-11-24", "Dairy", 41)];
  put(setSubSales(day ? subs.filter((s) => s.sale_date.startsWith(day)) : subs));
  put(setPeriodSubSales({ subs: [sub("2026-11-16", "Grocery", 50)], period: 2 }));
  put(setHourlySales([hour("2026-11-23", 9, 60)]));
  put(setLedgerSelectedDate(day));
  put(setLedgerTab(tab as never));
  if (other) put(setCounterpart({ storeid: 9, storeNumber: "9", storeName: "9 Elm" } as never));
  put(setExportSubDeptName("Dairy"));
  put(setExportSubDeptItems([{ productCode: "11", desc: "Milk", sev: "watch", tyNet: 4, tyQty: 1, lwNet: null, lyNet: null } as unknown as ExportSubDeptItem]));
  render(
    <Provider store={store}>
      <SalesExportModal
        onClose={close}
        storeName="104 Oakdale"
        days={DAYS as never}
        storeId={104}
        storeNumber="104"
        startDate="2026-11-23"
        endDate="2026-11-29"
        stores={[{}, {}] as LedgerRowData[]}
      />
    </Provider>,
  );
  return { store, close };
};
const group = (name: string) => within(screen.getByRole("region", { name }));
const tick = (name: RegExp) => fireEvent.click(screen.getByRole("checkbox", { name }));
const download = () => screen.getByRole("button", { name: /download csv/i });
const saved = () => api.save.mock.calls.map(([csv, name]) => ({ csv: csv as string, name: name as string }));

beforeEach(() => {
  api.save.mockReset();
  api.error.mockReset();
  api.top.mockReset();
});

describe("SalesExportModal", () => {
  it("starts with nothing ticked, a group for each tab, and the dates it covers", () => {
    open();
    expect(screen.getByText("Pick at least one dataset")).toBeInTheDocument();
    expect(download()).toBeDisabled();
    expect(screen.getAllByRole("region").map((r) => r.getAttribute("aria-label"))).toEqual([
      "Summary", "Sub depts", "Compare", "Hourly", "Top 200", "EVOH",
    ]);
    expect(screen.getByText("104 Oakdale | Nov 23 – Nov 29, 2026")).toBeInTheDocument();
  });

  it("offers the two stores' lists first once one is picked in Compare", () => {
    open({ other: true });
    const first = screen.getAllByRole("region")[0];
    expect(first).toHaveAccessibleName("104 Oakdale vs 9 Elm");
    expect(within(first).getAllByRole("checkbox")).toHaveLength(3);
  });

  it("saves a file for each list, named for the store, the list and its dates", async () => {
    const { close } = open();
    tick(/^sub depts ?one row each/i);
    tick(/^hours ?one row each/i);
    expect(screen.getByText("2 files, one per dataset")).toBeInTheDocument();
    fireEvent.click(download());
    await waitFor(() => expect(close).toHaveBeenCalled());
    expect(saved().map((f) => f.name)).toEqual([
      "104_Oakdale_Sub depts_Nov 23 – Nov 29, 2026.csv",
      "104_Oakdale_Hours_Nov 23 – Nov 29, 2026.csv",
    ]);
    expect(saved()[0].csv.split("\n")[0]).toMatch(/^Sub Dept #,Sub Dept,Net Sales/);
  });

  it("puts them all in one file when asked, each under its name", async () => {
    open();
    tick(/^sub depts ?one row each/i);
    tick(/^hours ?one row each/i);
    tick(/consolidate/i);
    expect(screen.getByText("2 datasets in one CSV")).toBeInTheDocument();
    fireEvent.click(download());
    await waitFor(() => expect(saved()).toHaveLength(1));
    expect(saved()[0].name).toBe("104_Oakdale_Sales_Nov 23 – Nov 29, 2026.csv");
    expect(saved()[0].csv).toContain('"Sub depts | Nov 23 – Nov 29, 2026"');
    expect(saved()[0].csv).toContain('"Hours | Nov 23 – Nov 29, 2026"');
  });

  it("compares with the matched days only", async () => {
    open();
    tick(/^sub depts every day/i);
    fireEvent.click(download());
    await waitFor(() => expect(saved()).toHaveLength(1));
    expect(saved()[0].csv).toContain("Grocery,Last Week,50.00");
    expect(saved()[0].csv).not.toContain("Never matched");
  });

  it("follows a picked day", async () => {
    open({ day: "2026-11-24" });
    expect(screen.getByText("104 Oakdale | Nov 24, 2026")).toBeInTheDocument();
    tick(/^sub dept by day grid/i);
    fireEvent.click(download());
    await waitFor(() => expect(saved()).toHaveLength(1));
    expect(saved()[0].name).toBe("104_Oakdale_Sub dept by day grid_Nov 24, 2026.csv");
    expect(saved()[0].csv).toContain("41.00");
    expect(saved()[0].csv).not.toContain("Nov 23");
  });

  it("saves an EVOH slide from what the tab has read, for the week", async () => {
    const { store } = open({ day: "2026-11-24" });
    const row = (code: string, name: string, received: number, sold: number) =>
      evohRow(
        { code, name, subDeptId: 1, subDeptName: "Grocery", units: 10, pounds: 0, net: 40, cogs: 20, costed: 10, vendors: [] },
        { weighed: false, movement: { days: 14, start: "", received, sold, net: received - sold, deliveries: 1 } },
      );
    store.dispatch(rememberEvoh({ key: "104__104__2026-11-29", value: [row("1", "Coffee", 20, 5), row("2", "Sugar", 5, 9)] }));
    await waitFor(() => expect(group("EVOH").getAllByText("1 item").length).toBe(2));
    fireEvent.click(group("EVOH").getByRole("checkbox", { name: /^sold more than received/i }));
    fireEvent.click(download());
    await waitFor(() => expect(saved()).toHaveLength(1));
    expect(saved()[0].name).toBe("104_Oakdale_EVOH Sold more than received_Nov 23 – Nov 29, 2026.csv");
    expect(saved()[0].csv).toContain("Sugar");
    expect(saved()[0].csv).not.toContain("Coffee");
  });

  it("offers the EVOH grid as it is filtered, with those items' figures", async () => {
    const { store } = open();
    expect(screen.queryByRole("checkbox", { name: /^what the grid is showing/i })).toBeNull();
    const row = (code: string, name: string) =>
      evohRow(
        { code, name, subDeptId: 1, subDeptName: "Grocery", units: 10, pounds: 0, net: 40, cogs: 20, costed: 10, vendors: [] },
        { weighed: false, movement: { days: 14, start: "", received: 20, sold: 5, net: 15, deliveries: 1 } },
      );
    act(() => {
      store.dispatch(rememberEvoh({ key: "104__104__2026-11-29", value: [row("1", "Coffee"), row("2", "Sugar")] }));
      store.dispatch(setEvohView({ name: "sug" }));
    });
    tick(/^what the grid is showing/i);
    fireEvent.click(download());
    await waitFor(() => expect(saved()).toHaveLength(1));
    expect(saved()[0].csv).toContain("Sugar");
    expect(saved()[0].csv).not.toContain("Coffee");
    expect(saved()[0].csv).toMatch(/^Received,40$/m);
  });

  it("adds the day by day week up from its days, and lists the exceptions", async () => {
    const { store } = open();
    for (let i = 23; i < 30; i += 1)
      store.dispatch(cacheRecapMix({
        key: `104__104__2026-11-${i}`,
        mix: { items: 1, codes: ["1"], refunds: { units: 0, net: 0 }, regular: 75, promo: 25, unknown: 0 } as never,
      }));
    store.dispatch(cacheRecapExceptions({ key: "104__104__2026-11-23__2026-11-29", byDay: {} }));
    tick(/^day by day/i);
    fireEvent.click(download());
    await waitFor(() => expect(saved()).toHaveLength(1));
    const lines = saved()[0].csv.split("\n");
    expect(lines).toHaveLength(9);
    expect(lines[1]).toContain("100.00,80.00,25.00");
    expect(lines[8]).toMatch(/^Week,201\.00/);
    expect(lines[8]).toMatch(/75\.0,25\.0$/);
  });

  it("leaves out what can't be read, says which, and stays open with nothing to save", async () => {
    api.top.mockResolvedValue({ data: { error: 1, msg: "down" } });
    const { close } = open();
    tick(/^top 200 items/i);
    fireEvent.click(download());
    await waitFor(() => expect(api.error).toHaveBeenCalledWith("Left out, could not be read: Top 200 items"));
    await waitFor(() => expect(download()).toBeEnabled());
    expect(saved()).toHaveLength(0);
    expect(close).not.toHaveBeenCalled();
    tick(/^hours ?one row each/i);
    fireEvent.click(download());
    await waitFor(() => expect(saved()).toHaveLength(1));
    expect(close).toHaveBeenCalled();
  });

  it("reads the two Top 200 lists once", async () => {
    const { store } = open();
    const item = { product_code: "1", product_description: "Coffee", sub_department_description: "Grocery", total_sales: 50, qty: 5, weight: 0, ext_cost: 20, margin: 60, qty_promo: 0 };
    api.top.mockResolvedValue({ data: { error: 0, items: [item], price_points: [] } });
    fireEvent.click(group("Top 200").getByRole("button", { name: "Select all" }));
    fireEvent.click(download());
    await waitFor(() => expect(saved()).toHaveLength(2));
    expect(api.top).toHaveBeenCalledTimes(3);
    expect(store.getState().dev.salesLedger.topItemsCache["104__2026-11-23__2026-11-29"]).toBeTruthy();
    store.dispatch(setTopItems({ key: "x", data: { rows: [], points: [], lw: [], ly: [] } }));
  });

  it("waits for the store's own sales", () => {
    open({ landed: false });
    tick(/^hours ?one row each/i);
    expect(screen.getByText("Still reading this store's sales")).toBeInTheDocument();
    expect(download()).toBeDisabled();
  });

  it("gives Items sold its dates once it is ticked, and holds a range that is too long", () => {
    open();
    expect(screen.queryByLabelText("Items sold from")).toBeNull();
    tick(/^items sold/i);
    expect(screen.getByLabelText("Items sold from")).toHaveValue("2026-11-23");
    fireEvent.change(screen.getByLabelText("Items sold from"), { target: { value: "2026-01-01" } });
    expect(screen.getByText(/items sold takes \d+ days or fewer/i)).toBeInTheDocument();
    expect(download()).toBeDisabled();
  });

  it("starts the sub dept's items on every grade, and leaves them out with none", () => {
    open();
    tick(/^dairy items/i);
    const grades = ["Critical", "Watch", "Healthy"].map((g) => screen.getByRole("button", { name: g }));
    grades.forEach((g) => expect(g).toHaveAttribute("aria-pressed", "true"));
    grades.forEach((g) => fireEvent.click(g));
    expect(screen.getByRole("checkbox", { name: /^dairy items/i })).toBeChecked();
    expect(download()).toBeDisabled();
  });
});
