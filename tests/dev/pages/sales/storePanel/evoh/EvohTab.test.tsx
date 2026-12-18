import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Provider } from "react-redux";
import { setupStore } from "@/store";
import { rememberEvoh } from "@/features/dev/devSalesCacheSlice";
import { setLedgerSelection, setSearchedDate } from "@/features/dev/devSalesLedgerSlice";
import EvohTab from "@/pages/sales/dev/storePanel/evoh/EvohTab";
import { evohRow } from "@/pages/sales/dev/storePanel/evoh/utils";
import type { StoreSelection } from "@/interfaces";

/* EVOH as it is read: the figures follow whatever the grid is showing. */

const api = vi.hoisted(() => ({ day: vi.fn(), moved: vi.fn(), save: vi.fn(), toast: vi.fn() }));
vi.mock("@/utils/csvExport", async (orig) => ({ ...(await orig<object>()), downloadCsv: api.save }));
vi.mock("@/components/toasts/hooks/useToast", () => ({ useToast: () => ({ success: api.toast }) }));
vi.mock("@/pages/sales/dev/storePanel/summary/utils/recapLoad", async (orig) => ({ ...(await orig<object>()), loadDayItems: api.day }));
vi.mock("@/pages/sales/dev/storePanel/utils/movement", async (orig) => ({ ...(await orig<object>()), fetchMovements: api.moved }));

const row = (code: string, name: string, dept: string, cost: number, price: number, received: number, sold: number, weighed = false) =>
  evohRow(
    {
      code, name, subDeptId: 1, subDeptName: dept, units: weighed ? 4 : 10, pounds: weighed ? 10 : 0,
      net: price * 10, cogs: cost * 10, costed: cost ? 10 : 0, vendors: [],
    },
    { weighed, movement: { days: 14, start: "", received, sold, net: received - sold, deliveries: 1 } },
  );
const ROWS = [
  row("1001", "Ground coffee", "Grocery", 9.84, 13.99, 288, 176),
  row("1002", "Sugar 4 lb", "Grocery", 2.46, 3.49, 160, 214),
  row("1003", "Flour 5 lb", "Grocery", 2.18, 3.29, 0, 66),
  row("1004", "Granola", "Grocery", 0, 4.79, 72, 38),
  row("1005", "Ribeye steak", "Meat", 9.87, 13.99, 186.4, 121.9, true),
];

const draw = (rows: typeof ROWS | null = ROWS, id = 12) => {
  const store = setupStore();
  store.dispatch(setSearchedDate("12/12/2026"));
  store.dispatch(setLedgerSelection({ storeId: id, storeNumber: "12", storeName: "Store 12", storeNumbersForId: ["12"], days: [] } as unknown as StoreSelection));
  if (rows) store.dispatch(rememberEvoh({ key: `${id}__12__2026-12-12`, value: rows }));
  const view = render(<Provider store={store}><EvohTab /></Provider>);
  return { store, ...view };
};
const part = (anchor: string) => within(document.querySelector(`[data-help="${anchor}"]`) as HTMLElement);
/** The rows of the slide showing, top to bottom. */
const listed = (slide = 0) =>
  [...document.querySelectorAll('[data-help="evoh-grid"] .snap-start')][slide].querySelectorAll("[aria-expanded]");
const names = (slide = 0) => [...listed(slide)].map((el) => el.querySelector("[title]")?.textContent);

beforeEach(() => {
  // jsdom has no scrolling of its own.
  Element.prototype.scrollTo = vi.fn() as unknown as typeof Element.prototype.scrollTo;
  api.day.mockReset();
  api.moved.mockReset();
  api.save.mockReset();
  api.toast.mockReset();
});

describe("the EVOH tab", () => {
  it("leads with the store's value on hand and shows how it adds up", () => {
    draw();
    const kpis = part("evoh-kpis");
    expect(kpis.getByText("$1,901.56")).toBeTruthy();
    expect(kpis.getByText("−$276.72")).toBeTruthy();
    expect(kpis.getByText("1 negative | 1 no receiver")).toBeTruthy();
    expect(kpis.getByText("520 units | 186.4 lb")).toBeTruthy();
    expect(part("evoh-adds-up").getByText("+$276.72")).toBeTruthy();
    expect(part("evoh-adds-up").getByText("$1,901.56")).toBeTruthy();
    expect(screen.getByText("Items sold Dec 6 – Dec 12")).toBeTruthy();
    expect(screen.getByText(/Received and sold over 14 days, Nov 29 – Dec 12/)).toBeTruthy();
  });

  it("lists the biggest values first and tags what is negative or has no receiver", () => {
    draw();
    expect(names()).toEqual(["Ground coffee", "Ribeye steak", "Granola", "Flour 5 lb", "Sugar 4 lb"]);
    const [, , granola, flour, sugar] = listed();
    expect(within(granola as HTMLElement).getByText("Retail")).toBeTruthy();
    expect(within(flour as HTMLElement).getByText("No receiver")).toBeTruthy();
    expect(within(flour as HTMLElement).getByText("—")).toBeTruthy();
    expect(within(sugar as HTMLElement).getByText("Negative")).toBeTruthy();
    expect(within(sugar as HTMLElement).getByText("−$132.84")).toBeTruthy();
  });

  it("moves the figures with the filters, and puts them back", async () => {
    draw();
    await userEvent.type(screen.getByPlaceholderText("Item or UPC"), "ribeye");
    expect(part("evoh-kpis").getByText("$636.62")).toBeTruthy();
    expect(screen.getByText(/1 of 5 items/)).toBeTruthy();
    await userEvent.click(screen.getByRole("button", { name: "Clear filters" }));
    expect(part("evoh-kpis").getByText("$1,901.56")).toBeTruthy();
  });

  it("keeps only the negative and no receiver items under Flagged", async () => {
    draw();
    await userEvent.click(screen.getByRole("button", { name: "Flagged 2" }));
    expect(names()).toEqual(["Flour 5 lb", "Sugar 4 lb"]);
    expect(part("evoh-side").getByText(/No stock left in these items/)).toBeTruthy();
  });

  it("narrows to a sell-through band, and shows them all again on a second click", async () => {
    draw();
    const band = () => screen.getByRole("button", { name: /50% to 99%/ });
    await userEvent.click(band());
    expect(names()).toEqual(["Ground coffee", "Ribeye steak", "Granola"]);
    await userEvent.click(band());
    expect(names()).toHaveLength(5);
  });

  it("opens a slide's own items from its tab", async () => {
    draw();
    await userEvent.click(screen.getByRole("button", { name: "No cost1" }));
    expect(screen.getByText("No cost", { selector: ".font-semibold" })).toBeTruthy();
    expect(names(4)).toEqual(["Granola"]);
    expect(part("evoh-kpis").getByText("$162.86", { selector: ".font-bold" })).toBeTruthy();
  });

  it("sorts by a column: biggest, smallest, then back", async () => {
    draw();
    const sell = () => screen.getAllByTitle("Sort by Sell-thru")[0];
    await userEvent.click(sell());
    expect(names()[0]).toBe("Sugar 4 lb");
    expect(names()[4]).toBe("Flour 5 lb");
    await userEvent.click(sell());
    expect(names()[0]).toBe("Granola");
    expect(names()[4]).toBe("Flour 5 lb");
    await userEvent.click(sell());
    expect(names()[0]).toBe("Ground coffee");
  });

  it("opens an item to what is left and the sum behind its value", async () => {
    draw();
    await userEvent.click(listed()[0]);
    const opened = part("evoh-item");
    expect(opened.getByText("112 left")).toBeTruthy();
    expect(opened.getByText("61.1%")).toBeTruthy();
    expect(opened.getByText("At average sold price, $13.99")).toBeTruthy();
    expect(opened.getByText("$1,566.88")).toBeTruthy();
    await userEvent.click(listed()[4]);
    expect(part("evoh-item").getByText("54 more sold than received")).toBeTruthy();
    await userEvent.click(listed()[4]);
    expect(document.querySelector('[data-help="evoh-item"]')).toBeNull();
  });

  it("exports what the grid is showing, with the figures of those items", async () => {
    draw();
    await userEvent.click(screen.getByRole("button", { name: "Flagged 2" }));
    await userEvent.click(screen.getByRole("button", { name: "Export" }));
    const [csv, name] = api.save.mock.calls[0];
    expect(name).toBe("Store_12_EVOH_Flagged_Dec 6 – Dec 12, 2026.csv");
    expect(csv).toContain("Negative on Hand,-276.72");
    expect(csv).toContain("Flour 5 lb");
    expect(csv).not.toContain("Ground coffee");
    expect(api.toast).toHaveBeenCalledWith("Exported Flagged: 2 items with their KPIs and averages");
  });

  it("says when nothing matches, with nothing to export", async () => {
    draw();
    await userEvent.type(screen.getByPlaceholderText("Item or UPC"), "zzz");
    expect(screen.getAllByText("No items match these filters")).toHaveLength(5);
    expect((screen.getByRole("button", { name: "Export" }) as HTMLButtonElement).disabled).toBe(true);
  });

  it("holds its shape while the 14 days are read, and says how far along they are", async () => {
    api.day.mockResolvedValue([]);
    api.moved.mockReturnValue(new Promise(() => {}));
    draw(null, 21);
    await waitFor(() => expect(screen.getByText("Reading the last 14 days | 7 of 9")).toBeTruthy());
    expect(screen.getByText("Est. value on hand", { selector: ".cc-caps-strong" })).toBeTruthy();
    expect(document.querySelector('[aria-busy="true"]')).not.toBeNull();
  });

  it("shows no totals from part of the data, and reads again on Retry", async () => {
    api.day.mockResolvedValue([]);
    api.moved.mockRejectedValueOnce(new Error("down")).mockResolvedValue(new Map());
    draw(null, 22);
    await waitFor(() => expect(screen.getByRole("alert").textContent).toBe("Could not load the last 14 days"));
    expect(document.querySelector('[data-help="evoh-kpis"]')).toBeNull();
    await userEvent.click(screen.getByRole("button", { name: "Retry" }));
    await waitFor(() => expect(screen.getAllByText("No items match these filters").length).toBe(5));
  });
});
