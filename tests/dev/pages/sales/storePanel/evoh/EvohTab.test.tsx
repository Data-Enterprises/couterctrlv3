import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Provider } from "react-redux";
import { setupStore } from "@/store";
import { rememberEvoh } from "@/features/dev/devSalesCacheSlice";
import { setLedgerSelection, setSearchedDate } from "@/features/dev/devSalesLedgerSlice";
import EvohTab from "@/pages/sales/dev/storePanel/evoh/EvohTab";
import { evohRow } from "@/pages/sales/dev/storePanel/evoh/utils";
import type { StoreSelection } from "@/interfaces";

/* EVOH as it is read: the figures follow whatever the grid is showing. */

const api = vi.hoisted(() => ({ day: vi.fn(), moved: vi.fn(), copy: vi.fn() }));
vi.mock("@/components/toasts/hooks/useToast", () => ({ useToast: () => ({ success: vi.fn(), error: vi.fn() }) }));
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
/** Sets a column's text filter on the slide showing. */
const filter = async (column: string, box: string, text: string) => {
  fireEvent.click(screen.getAllByText(column)[0]);
  await userEvent.type(screen.getByLabelText(box), text);
  fireEvent.click(screen.getByText("Apply"));
};
/** The rows of the slide showing, top to bottom. */
const listed = (slide = 0) =>
  [...document.querySelectorAll('[data-help="evoh-grid"] .snap-start')][slide].querySelectorAll("[aria-expanded]");
const names = (slide = 0) => [...listed(slide)].map((el) => el.querySelector("[title]")?.textContent);

beforeEach(() => {
  // jsdom has no scrolling of its own.
  Element.prototype.scrollTo = vi.fn() as unknown as typeof Element.prototype.scrollTo;
  api.day.mockReset();
  api.moved.mockReset();
  api.copy.mockReset();
});

describe("the EVOH tab", () => {
  it("leads with the store's value on hand, and what is not counted in it", () => {
    draw();
    const value = part("evoh-value");
    expect(value.getByText("$1,901.56")).toBeTruthy();
    expect(value.getByText("| −$132.84")).toBeTruthy();
    expect(value.getByText("| −$143.88")).toBeTruthy();
    expect(value.getAllByText("1 item")).toHaveLength(2);
  });

  it("averages what is in stock, a pound beside a unit", () => {
    draw();
    const averages = part("evoh-averages");
    expect(averages.getByText("$633.85")).toBeTruthy();
    expect(averages.getByText("$9.84")).toBeTruthy();
    expect(averages.getByText("| $9.87 lb")).toBeTruthy();
    expect(averages.getByText("| 64.5 lb")).toBeTruthy();
  });

  it("counts items by how much of what came in has sold", () => {
    draw();
    const sell = part("evoh-sell-through");
    expect(sell.getByText("3 items")).toBeTruthy();
    expect(sell.getByText("100% and over")).toBeTruthy();
  });

  it("lists the biggest values first, with a dash for no receiver or no cost", () => {
    draw();
    expect(names()).toEqual(["Ground coffee", "Ribeye steak", "Granola", "Flour 5 lb", "Sugar 4 lb"]);
    const [, , granola, flour, sugar] = listed();
    expect(within(granola as HTMLElement).getByTitle(/valued at its average sold price, \$4\.79/).textContent).toBe("—");
    expect(within(flour as HTMLElement).getAllByText("—")).toHaveLength(2);
    expect(within(sugar as HTMLElement).getByText("−$132.84")).toBeTruthy();
  });

  it("moves the figures with the filters, and puts them back", async () => {
    draw();
    await filter("Description", "Search description…", "ribeye");
    expect(part("evoh-value").getByText("$636.62")).toBeTruthy();
    expect(names()).toEqual(["Ribeye steak"]);
    await userEvent.click(screen.getByRole("button", { name: "Clear filters" }));
    expect(part("evoh-value").getByText("$1,901.56")).toBeTruthy();
  });

  it("finds an item by its UPC, with nothing to average when it has no stock left", async () => {
    draw();
    await filter("UPC", "Search UPC…", "1003");
    expect(names()).toEqual(["Flour 5 lb"]);
    expect(part("evoh-averages").getAllByText("—")).toHaveLength(4);
  });

  it("filters by sub dept from its heading, once applied", () => {
    draw();
    fireEvent.click(screen.getAllByText("Sub dept")[0]);
    fireEvent.click(screen.getByText("All sub depts"));
    fireEvent.click(screen.getAllByText("Meat").find((el) => el.closest('[data-help="evoh-filters"]'))!);
    expect(names()).toHaveLength(5);
    fireEvent.click(screen.getByText("Apply"));
    expect(names()).toEqual(["Ribeye steak"]);
  });

  it("copies one UPC, or every UPC the filters leave, from a right-click", async () => {
    Object.defineProperty(navigator, "clipboard", { value: { writeText: api.copy.mockResolvedValue(undefined) }, configurable: true });
    draw();
    fireEvent.contextMenu(listed()[1]);
    fireEvent.click(screen.getByText("Copy UPC"));
    expect(api.copy).toHaveBeenLastCalledWith("1005");
    fireEvent.contextMenu(listed()[1]);
    fireEvent.click(screen.getByText(/^Copy all/));
    expect(api.copy.mock.lastCall?.[0].split(/[\s,]+/)).toEqual(["1001", "1005", "1004", "1003", "1002"]);
  });

  it("forgets its filters when the tab closes", async () => {
    const { store, unmount } = draw();
    await filter("UPC", "Search UPC…", "1003");
    expect(store.getState().dev.salesLedger.evohView.upc).toBe("1003");
    unmount();
    expect(store.getState().dev.salesLedger.evohView.upc).toBe("");
  });

  it("opens a slide's own items from its tab", async () => {
    draw();
    await userEvent.click(screen.getByRole("button", { name: "No cost1" }));
    expect(names(4)).toEqual(["Granola"]);
    expect(part("evoh-value").getByText("$162.86", { selector: ".font-bold" })).toBeTruthy();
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

  it("says when nothing matches", async () => {
    draw();
    await filter("Description", "Search description…", "zzz");
    expect(screen.getAllByText("No items match these filters")).toHaveLength(5);
  });

  it("holds its shape while the 14 days are read, and says how far along they are", async () => {
    api.day.mockResolvedValue([]);
    api.moved.mockReturnValue(new Promise(() => {}));
    draw(null, 21);
    await waitFor(() => expect(screen.getByText("Reading the last 14 days | 7 of 9")).toBeTruthy());
    expect(screen.getByRole("heading", { name: "Est. value on hand" })).toBeTruthy();
    expect(document.querySelector('[aria-busy="true"]')).not.toBeNull();
  });

  it("shows no totals from part of the data, and reads again on Retry", async () => {
    api.day.mockResolvedValue([]);
    api.moved.mockRejectedValueOnce(new Error("down")).mockResolvedValue(new Map());
    draw(null, 22);
    await waitFor(() => expect(screen.getByRole("alert").textContent).toBe("Could not load the last 14 days"));
    expect(document.querySelector('[data-help="evoh-value"]')).toBeNull();
    await userEvent.click(screen.getByRole("button", { name: "Retry" }));
    await waitFor(() => expect(screen.getAllByText("No items match these filters").length).toBe(5));
  });
});
