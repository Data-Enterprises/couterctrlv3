import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { Provider } from "react-redux";
import { setupStore } from "@/store";
import {
  setPickedDay,
  setSaleTypes,
  setSearchedScope,
  setSelectedStoreId,
  setSelectedStoreNumber,
  setStoreTab,
  setTypeTotals,
} from "@/features/dev/devLossPreventionSlice";
import StorePanel from "@/pages/lossPrevention/dev/store/StorePanel";
import { searchKeyOf } from "@/pages/lossPrevention/dev/hooks/totals";
import { DISCLAIMER } from "@/pages/lossPrevention/dev/utils/csv";
import type { ExceptionLine } from "@/api/exceptionLines";
import type { CashierDetails } from "@/interfaces";

/*
 * The open store's export: each tab's list as the page has it, over the type
 * and day the page is on, and a line on what the data can't say whenever the
 * file names cashiers.
 */

const { download } = vi.hoisted(() => ({ download: vi.fn() }));
vi.mock("@/utils/csvExport", async (real) => ({
  ...(await real<typeof import("@/utils/csvExport")>()),
  downloadCsv: download,
}));

const line = (over: Partial<ExceptionLine>): ExceptionLine => ({
  storeid: 104, store_name: "104 Oakdale", store_number: "104", sale_type: "Refunded",
  sale_date: "2026-11-28T00:00:00", line_number: 1, terminal: 4, total_sales: -10, net_sales: -10,
  sale_id: "104-1-4-11-28-2026", product_code: "0001", product_description: "Drill kit", price_type: null, qty: -1,
  weight: null, is_discounted: null, is_coupon: null, total_rounded_tax: null, cashier_number: 12,
  cashier_name: "Dana R.", sale_start_time: "165210", sale_end_time: null, ...over,
});

// Dana's refund is at 4 pm, an hour the usual weeks have; Marcus' void at 10 pm is outside them, so it is flagged.
const WEEK = [
  line({ total_sales: -186 }),
  line({ sale_id: "104-2-2-11-27-2026", sale_date: "2026-11-27T00:00:00", total_sales: 94, qty: 1, cashier_number: 7, cashier_name: "Marcus T.", terminal: 2, sale_type: "Voided", sale_start_time: "224100", product_code: "0002", product_description: "Paint" }),
];
const USUAL = [line({ sale_id: "104-9-4-11-21-2026", sale_date: "2026-11-21T00:00:00", total_sales: -60 })];

vi.mock("@/utils/exceptionLinesLoad", () => ({
  loadWeekExceptions: (_u: string, _t: string, _id: number, _n: string, start: string) =>
    Promise.resolve(start === "2026-11-23" ? WEEK : USUAL),
}));

const d = (store: string, amount: number): CashierDetails => ({
  transaction_count: 1, total_items: 1, amount, qty: 1, avg_item_amount: 0, avg_item_qty: 0, weight: 0,
  sale_type: "Refunded", storeid: Number(store), store_number: store, store_name: `${store} Store`, sale_date: "",
  cashier_count: 1, average_dollars: 0, average_qty: 0,
});

const opened = () => {
  const store = setupStore();
  store.dispatch(setSearchedScope({ singleDate: "11/29/2026", type: "Group", lastStore: 0, lastGroup: 3 }));
  store.dispatch(setSaleTypes([{ sale_type: "Refunded" }, { sale_type: "Voided" }]));
  store.dispatch(
    setTypeTotals({ key: searchKeyOf({ useGroups: 1, searchValue: 3, lpStart: "2026-11-23" }), week: [d("104", -280), d("117", -100)], usual: [d("104", -120), d("117", -200)] }),
  );
  store.dispatch(setSelectedStoreId(104));
  store.dispatch(setSelectedStoreNumber("104"));
  return store;
};

const openExport = async (store: ReturnType<typeof setupStore>) => {
  render(
    <Provider store={store}>
      <StorePanel />
    </Provider>,
  );
  await waitFor(() => expect(screen.getByLabelText("Export CSV")).toBeTruthy());
  fireEvent.click(screen.getByLabelText("Export CSV"));
};

const file = () => ({ text: download.mock.calls[0][0] as string, name: download.mock.calls[0][1] as string });

beforeEach(() => download.mockClear());

describe("Loss Prevention's store export", () => {
  it("downloads the picked list with its scope on top, and the disclaimer when it names cashiers", async () => {
    await openExport(opened());
    const button = screen.getByText("Download CSV").closest("button")!;
    expect(button.disabled).toBe(true);
    fireEvent.click(screen.getByLabelText(/^Cashiers/));
    fireEvent.click(button);
    const { text, name } = file();
    expect(text).toContain("Cashiers | 104 Store | All exceptions | 11/23 – 11/29/2026");
    expect(text).toContain("12,Dana R.,Critical,520,Amount,186,30");
    expect(text).toContain("7,Marcus T.,No usual week,,Amount,94,");
    expect(text).toContain(DISCLAIMER.split(",")[0]);
    expect(name).toBe("loss-prevention_104-Store_All-exceptions_2026-11-29_Cashiers.csv");
    // It closes once the file is down.
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("selects a whole group, and says what the file will hold", async () => {
    await openExport(opened());
    expect(screen.getByText("Pick at least one dataset")).toBeTruthy();
    const summaries = within(screen.getByRole("region", { name: "Summaries" }));
    fireEvent.click(summaries.getByText("Select all"));
    expect(screen.getByText("4 datasets in one CSV")).toBeTruthy();
    fireEvent.click(summaries.getByText("Clear"));
    expect(screen.getByText("Pick at least one dataset")).toBeTruthy();
  });

  it("says Cashiers exports nothing once its last grade is cleared, and starts it on every grade when ticked again", async () => {
    await openExport(opened());
    const cashiers = screen.getByRole("checkbox", { name: /^Cashiers/ }) as HTMLInputElement;
    fireEvent.click(cashiers);
    for (const g of ["Critical", "Watch", "OK", "No usual week"]) fireEvent.click(screen.getByRole("button", { name: g }));
    expect(cashiers.checked).toBe(true);
    expect(screen.getByText(/this dataset exports nothing/)).toBeTruthy();
    expect((screen.getByText("Download CSV") as HTMLButtonElement).disabled).toBe(true);
    // Ticking another dataset doesn't put the grades back.
    fireEvent.click(screen.getByRole("checkbox", { name: /^Lanes/ }));
    expect(screen.getByText(/this dataset exports nothing/)).toBeTruthy();
    fireEvent.click(cashiers);
    fireEvent.click(cashiers);
    expect(screen.getByRole("button", { name: "Critical" }).getAttribute("aria-pressed")).toBe("true");
  });

  it("leaves the disclaimer off a file with no names in it", async () => {
    await openExport(opened());
    fireEvent.click(screen.getByLabelText(/^Lanes/));
    fireEvent.click(screen.getByText("Download CSV"));
    expect(file().text).not.toContain("never why");
  });

  it("narrows the cashiers to the grades left on", async () => {
    await openExport(opened());
    fireEvent.click(screen.getByLabelText(/^Cashiers/));
    fireEvent.click(screen.getByText("No usual week"));
    fireEvent.click(screen.getByText("Download CSV"));
    expect(file().text).toContain("Dana R.");
    expect(file().text).not.toContain("Marcus T.");
  });

  it("exports every transaction from another tab, and the tab's own filters from Transactions", async () => {
    await openExport(opened());
    fireEvent.click(screen.getByLabelText(/^Transactions/));
    fireEvent.click(screen.getByText("Download CSV"));
    expect(file().text).toContain("Dana R.");
    expect(file().text).toContain("Outside usual hours,2,2026-11-27,10:41 pm,Lane 2,7,Marcus T.,Voided,1,94");
  });

  it("starts on the filters when opened from Transactions, which rests on flagged only", async () => {
    const store = opened();
    store.dispatch(setStoreTab("transactions"));
    await openExport(store);
    // A preset's own options show once it is ticked.
    expect(screen.queryByRole("button", { name: /^As filtered/ })).toBeNull();
    fireEvent.click(screen.getByRole("checkbox", { name: /^Transactions/ }));
    expect(screen.getByRole("button", { name: "As filtered on the tab 1" }).getAttribute("aria-pressed")).toBe("true");
    fireEvent.click(screen.getByText("Download CSV"));
    expect(file().text).toContain("Marcus T.");
    expect(file().text).not.toContain("Dana R.");
  });

  it("follows the picked day, in the rows, the scope line and the file name", async () => {
    const store = opened();
    store.dispatch(setPickedDay("2026-11-28"));
    await openExport(store);
    fireEvent.click(screen.getByLabelText(/^Types/));
    fireEvent.click(screen.getByText("Download CSV"));
    expect(file().text).toContain("Types | 104 Store | All exceptions | Saturday 2026-11-28");
    expect(file().text).toContain("Refunded,");
    expect(file().text).not.toContain("Voided,");
    expect(file().name).toContain("_2026-11-28_");
  });

  it("builds a grouping of the user's own, previewed and downloaded the same", async () => {
    await openExport(opened());
    fireEvent.click(screen.getByText("Custom"));
    fireEvent.click(screen.getByLabelText("Day"));
    fireEvent.click(screen.getByLabelText("Amount"));
    expect(screen.getByText("Showing 2 of 2 rows")).toBeTruthy();
    fireEvent.click(screen.getByText("Download CSV"));
    expect(file().text).toBe("Day,Amount\n2026-11-27,94\n2026-11-28,186");
  });
});
