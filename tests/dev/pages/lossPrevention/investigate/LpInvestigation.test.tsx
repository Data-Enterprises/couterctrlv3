import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { Provider } from "react-redux";
import { setupStore } from "@/store";
import {
  setCounterpart,
  setCounterpartLines,
  setCounterpartLinesError,
  setInvestigation,
  setSaleTypes,
  setSearchedScope,
  setSelectedStoreId,
  setSelectedStoreNumber,
  setStoreLines,
  setStoreTab,
} from "@/features/dev/devLossPreventionSlice";
import LpInvestigation from "@/pages/lossPrevention/dev/investigate/LpInvestigation";
import type { ExceptionLine } from "@/api/exceptionLines";

/*
 * The notebook as a person meets it: where they are and what is being read in the navy bar, the four steps, the
 * finding, a step's rows, and Back to where they came from.
 */

const { load, download } = vi.hoisted(() => ({ load: vi.fn(), download: vi.fn() }));
vi.mock("@/utils/exceptionLinesLoad", () => ({ loadWeekExceptions: load }));
vi.mock("@/utils/csvExport", async (real) => ({ ...(await real<typeof import("@/utils/csvExport")>()), downloadCsv: download }));
vi.mock("@/pages/lossPrevention/dev/investigate/utils/paidOuts", () => ({ loadPaidOuts: () => Promise.resolve([]) }));
vi.mock("@/components-dev/PageInfoButton", () => ({ default: () => null }));
vi.mock("@/api/lossPrevention", async (orig) => ({
  ...(await orig<typeof import("@/api/lossPrevention")>()),
  getCashierTransaction: () => Promise.resolve({ data: { error: 0, transaction: [] } }),
}));
vi.mock("@/components/toasts/hooks/useToast", () => ({
  useToast: () => ({ success: vi.fn(), error: vi.fn(), info: vi.fn(), warning: vi.fn(), warn: vi.fn() }),
}));

let n = 0;
const line = (store: number, sale: number, over: Partial<ExceptionLine> = {}): ExceptionLine => ({
  storeid: store, store_name: "", store_number: String(store), sale_type: "Voided", sale_date: "2026-11-20", line_number: ++n,
  terminal: 3, total_sales: 20, net_sales: 20, sale_id: `${store}-${sale}-3-11-20-2026`, product_code: "0283600123",
  product_description: "CIG CARTON KING", price_type: null, qty: 1, weight: null, is_discounted: false, is_coupon: false,
  total_rounded_tax: 0, cashier_number: 12, cashier_name: "Dana R.", sale_start_time: "190000", sale_end_time: null, ...over,
});

const opened = (kind: "store" | "cashier") => {
  const store = setupStore();
  store.dispatch(setSearchedScope({ singleDate: "11/22/2026", type: "Group", lastStore: 0, lastGroup: 3 }));
  store.dispatch(setSaleTypes([{ sale_type: "Voided" }]));
  store.dispatch(setSelectedStoreId(27));
  store.dispatch(setSelectedStoreNumber("27"));
  store.dispatch(setCounterpart({ storeid: 15, storeNumber: "15", storeName: "015 - IGA HODGENVILLE KY" }));
  store.dispatch(setStoreLines({ key: "27|27|2026-11-16", week: Array.from({ length: 25 }, (_v, i) => line(27, 100 + i, { cashier_number: 12 + (i % 4) })), usual: [] }));
  store.dispatch(setCounterpartLines({ key: "15|15|2026-11-16", week: Array.from({ length: 10 }, (_v, i) => line(15, 100 + i, { total_sales: 10 })), usual: [] }));
  store.dispatch(setStoreTab(kind === "store" ? "types" : "cashiers"));
  store.dispatch(
    setInvestigation(kind === "store" ? { kind: "store", type: "Voided" } : { kind: "cashier", type: "Voided", cashier: "12", cashierName: "Dana R." }),
  );
  return store;
};

describe("LP Investigate", () => {
  beforeAll(() => {
    Element.prototype.scrollTo = vi.fn();
  });
  beforeEach(() => {
    load.mockReset().mockResolvedValue([]);
    download.mockReset();
  });

  it("opens the store investigation on its Summary, the two stores in the bar", async () => {
    render(
      <Provider store={opened("store")}>
        <LpInvestigation />
      </Provider>,
    );
    expect(await screen.findByText("Store vs store")).toBeTruthy();
    expect(screen.getAllByText("015 - IGA HODGENVILLE KY").length).toBeGreaterThan(0);
    for (const t of ["Summary", "Where", "Receipts", "Hand-off"]) expect(screen.getAllByText(t).length).toBeGreaterThan(0);
    expect(screen.getByText(/rang more voids than 015/)).toBeTruthy();
    expect(screen.getByText("+$400.00")).toBeTruthy();
    expect(screen.getByText("How the gap splits")).toBeTruthy();
  });

  it("moves to the Hand-off step and back out to the comparison", async () => {
    const store = opened("store");
    render(
      <Provider store={store}>
        <LpInvestigation />
      </Provider>,
    );
    fireEvent.click((await screen.findAllByText("Hand-off"))[0]);
    expect(screen.getByText("Who gets a list")).toBeTruthy();
    fireEvent.click(screen.getByText("‹ Back"));
    await waitFor(() => expect(store.getState().dev.lossPrevention.investigation).toBeNull());
    expect(store.getState().dev.lossPrevention.storeTab).toBe("types");
  });

  it("closes an open receipt on Escape before it leaves the notebook", async () => {
    const store = opened("store");
    render(
      <Provider store={store}>
        <LpInvestigation />
      </Provider>,
    );
    fireEvent.click((await screen.findAllByText("Receipts"))[0]);
    fireEvent.click(screen.getAllByText("Every void")[0]);
    fireEvent.click(screen.getAllByTitle("Open the receipt")[0]);
    expect(await screen.findByLabelText("Close receipt")).toBeTruthy();
    fireEvent.keyDown(document, { key: "Escape" });
    await waitFor(() => expect(screen.queryByLabelText("Close receipt")).toBeNull());
    expect(store.getState().dev.lossPrevention.investigation).not.toBeNull();
    fireEvent.keyDown(document, { key: "Escape" });
    await waitFor(() => expect(store.getState().dev.lossPrevention.investigation).toBeNull());
  });

  it("exports a store investigation from the platform's export window: the ticked steps and receipts in one file", async () => {
    render(
      <Provider store={opened("store")}>
        <LpInvestigation />
      </Provider>,
    );
    fireEvent.click(await screen.findByLabelText("Export CSV"));
    expect(screen.getByRole("dialog", { name: "Export CSV" })).toBeTruthy();
    expect((screen.getByText("Download CSV") as HTMLButtonElement).disabled).toBe(true);
    fireEvent.click(screen.getByRole("checkbox", { name: /^Summary/ }));
    fireEvent.click(screen.getByRole("checkbox", { name: /^Receipts/ }));
    fireEvent.click(screen.getByText("Download CSV"));
    const [text, name] = download.mock.calls[0];
    expect(name).toMatch(/^loss-prevention_.*vs-015_Voided_2026-11-22_investigation-export\.csv$/);
    expect(text).toMatch(/^Summary \| .* vs 015 - IGA HODGENVILLE KY \| Voided \| 11\/16 – 11\/22\/2026\n/);
    expect(text).toContain("Just a busier store?");
    expect(text).toContain("Date,Time,Lane,Cashier,Receipt");
    expect(text).not.toContain("Where it sits");
    expect(text).toContain("never why or who is responsible");
    expect(screen.queryByRole("dialog", { name: "Export CSV" })).toBeNull();
  });

  it("offers a cashier's steps, and groups only their receipts in Custom, closing on the disclaimer", async () => {
    render(
      <Provider store={opened("cashier")}>
        <LpInvestigation />
      </Provider>,
    );
    fireEvent.click(await screen.findByLabelText("Export CSV"));
    for (const label of [/^Summary/, /^When/, /^Where and what/, /^Hand-off/, /^Receipts/]) expect(screen.getByRole("checkbox", { name: label })).toBeTruthy();
    fireEvent.click(screen.getByText("Custom"));
    // It is about one cashier and one type, so neither is a grouping.
    expect(screen.queryByRole("checkbox", { name: "Cashier" })).toBeNull();
    expect(screen.queryByRole("checkbox", { name: "Type" })).toBeNull();
    fireEvent.click(screen.getByRole("checkbox", { name: "Lane" }));
    fireEvent.click(screen.getByRole("checkbox", { name: "Transactions" }));
    fireEvent.click(screen.getByText("Download CSV"));
    const [text, name] = download.mock.calls[0];
    expect(name).toMatch(/Dana-R_Voided_2026-11-22_investigation-custom\.csv$/);
    // Seven of the store's 25 voids are theirs.
    expect(text).toContain("Lane,Transactions\nLane 3,7\n");
    expect(text).toContain("never why or who is responsible");
  });

  it("closes the export window on Escape without leaving the notebook", async () => {
    const store = opened("store");
    render(
      <Provider store={store}>
        <LpInvestigation />
      </Provider>,
    );
    fireEvent.click(await screen.findByLabelText("Export CSV"));
    fireEvent.keyDown(document, { key: "Escape" });
    expect(screen.queryByRole("dialog", { name: "Export CSV" })).toBeNull();
    await new Promise((r) => setTimeout(r, 300));
    expect(store.getState().dev.lossPrevention.investigation).not.toBeNull();
  });

  it("has a way back when the other store's exceptions can't be read", async () => {
    load.mockRejectedValue(new Error("Exceptions could not be read"));
    const store = opened("store");
    store.dispatch(setCounterpartLines(null));
    store.dispatch(setCounterpartLinesError(null));
    render(
      <Provider store={store}>
        <LpInvestigation />
      </Provider>,
    );
    expect(await screen.findByText("Exceptions could not be read")).toBeTruthy();
    fireEvent.click(screen.getByText("Back"));
    expect(store.getState().dev.lossPrevention.investigation).toBeNull();
  });

  it("opens a cashier's investigation with the innocent checks first", async () => {
    render(
      <Provider store={opened("cashier")}>
        <LpInvestigation />
      </Provider>,
    );
    expect(await screen.findByText("Cashier")).toBeTruthy();
    expect(screen.getAllByText("Dana R.").length).toBeGreaterThan(0);
    expect(screen.getByText("Really theirs?")).toBeTruthy();
    expect(screen.getByText("Where and what")).toBeTruthy();
    // Seven voids: the step says there are too few, not the question they failed.
    expect(screen.getByText("Too few to go on | Above their usual")).toBeTruthy();
  });
});
