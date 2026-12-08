import { beforeEach, describe, expect, it, vi } from "vitest";
import { Provider } from "react-redux";
import { MemoryRouter } from "react-router";
import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { setupStore } from "@/store";
import { addCompWeek, addListSearch, failCompWeek, setCompStore, setCompTab, setCompView, startComps, swapCompSides } from "@/features/dev/devItemCompsSlice";
import ItemComps from "@/pages/itemComps/dev/ItemComps";

const api = vi.hoisted(() => ({ lookup: vi.fn(), list: vi.fn() }));
vi.mock("@/api/lossPrevention", () => ({ getProductLookup: api.lookup, getTransactionList: api.list }));
vi.mock("@/api/rollup", () => ({ getRollup: () => new Promise(() => {}) }));
vi.mock("@/api/subMargins", async (real) => ({ ...(await real<object>()), getItemActions: () => new Promise(() => {}) }));
vi.mock("@/components/toasts/hooks/useToast", () => ({
  useToast: () => ({ success: vi.fn(), error: vi.fn(), warn: vi.fn() }),
}));

const line = (sale_id: string, product_code: string) => ({
  sale_id,
  storeid: 10,
  store_number: "010",
  product_code,
  product_description: `ITEM ${product_code}`,
  price_type: "REG",
  qty: 1,
  total_sales: 5,
  total_rounded_tax: 0,
});

const WEEKS = ["2026-11-14", "2026-11-21", "2026-11-28", "2026-12-05"];

const draw = (group: boolean, storeCount: number, weeks = WEEKS) => {
  const store = setupStore();
  store.dispatch(startComps({ group, id: 10, name: "Marketing", weekEnding: "2026-12-05" }));
  store.dispatch(setCompView("report"));
  ["1", "2"].forEach((code, i) =>
    store.dispatch(
      addListSearch({
        id: `list-${i + 1}`,
        search: { label: i ? "pepsi" : "coke", kind: "name", scope: "", missing: [], items: [{ code, name: code, units: 1, carts: 1 }] },
      }),
    ),
  );
  for (const end of weeks)
    store.dispatch(addCompWeek({ end, week: { codes: ["1", "2"], rows: [] }, stores: {}, names: {}, subs: {}, storeCount }));
  store.dispatch(setCompTab("baskets"));
  render(
    <Provider store={store}>
      <MemoryRouter initialEntries={["/item-comps"]}>
        <ItemComps />
      </MemoryRouter>
    </Provider>,
  );
  return store;
};

/** Waits for all four weeks' receipts. The progress line and its Stop go with the last of them. */
const allRead = async (store: ReturnType<typeof setupStore>) => {
  await waitFor(() => expect(Object.keys(store.getState().dev.itemComps.receiptParts)).toHaveLength(4));
  expect(screen.queryByText(/receipts read|^Newest week first|^Finding the receipts/)).not.toBeInTheDocument();
  expect(screen.queryByRole("button", { name: "Stop" })).not.toBeInTheDocument();
};

describe("reading receipts", () => {
  beforeEach(() => {
    api.lookup.mockReset().mockImplementation((_u, _t, start: string) => Promise.resolve({ data: { error: 0, transaction_ids: [`10-${start}`] } }));
    api.list.mockReset().mockImplementation((_u, _t, ids: string[]) =>
      Promise.resolve({ data: { error: 0, total_pages: 1, transactions: ids.flatMap((id) => [line(id, "1"), line(id, "3")]) } }),
    );
  });

  it("reads each week's receipts, newest first, and keeps them when A and B are swapped", async () => {
    const store = draw(false, 1);
    expect(screen.getByRole("button", { name: "Stop" })).toBeInTheDocument();
    await allRead(store);
    expect(api.list.mock.calls[0][2]).toEqual(["10-2026-11-29"]);
    act(() => void store.dispatch(swapCompSides()));
    await waitFor(() => expect(Object.values(store.getState().dev.itemComps.receiptParts)[0][0].B.all.carts).toBe(1));
    expect(api.list).toHaveBeenCalledTimes(4);
  });

  it("waits for every week of item sales, which say what a deal is", async () => {
    const store = draw(false, 1, WEEKS.slice(1));
    act(() => void store.dispatch(failCompWeek(WEEKS[0])));
    expect(screen.getByText("No receipts yet")).toBeInTheDocument();
    expect(api.lookup).not.toHaveBeenCalled();
    act(() => void store.dispatch(addCompWeek({ end: WEEKS[0], week: { codes: ["1", "2"], rows: [] }, stores: {}, names: {}, subs: {}, storeCount: 1 })));
    await allRead(store);
  });

  it("asks before reading a group of more than 50 stores", async () => {
    const store = draw(true, 64);
    expect(screen.getByText("This group has 64 stores")).toBeInTheDocument();
    expect(api.lookup).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Load baskets" }));
    await allRead(store);
  });

  it("opens the slide of the gap picked, and lists the stores only for a whole group", async () => {
    Element.prototype.scrollTo = vi.fn();
    const store = draw(true, 2);
    await allRead(store);
    const slides = document.querySelector<HTMLElement>("[data-help=cart-slides]")!;
    expect(within(slides).getAllByText("Store")).toHaveLength(3);

    fireEvent.click(screen.getByRole("button", { name: /^Small baskets\s*1 to 3 items/ }));
    expect(within(slides).getByRole("button", { name: "Small baskets" })).toHaveAttribute("aria-current", "true");
    fireEvent.click(within(slides).getByRole("button", { name: "Average items" }));
    expect(screen.getByRole("button", { name: /^Average items\s*per basket/ })).toHaveAttribute("aria-pressed", "true");

    act(() => void store.dispatch(setCompStore("10|010")));
    expect(within(slides).queryByText("Store")).not.toBeInTheDocument();
  });

  it("opens the item picked in Bought with, and keeps it when the tab is left", async () => {
    Element.prototype.scrollTo = vi.fn();
    api.list.mockImplementation((_u, _t, ids: string[]) =>
      Promise.resolve({ data: { error: 0, total_pages: 1, transactions: ids.flatMap((id) => [line(id, "1"), line(id, "3"), line(id, "4")]) } }),
    );
    const store = draw(true, 2);
    await allRead(store);
    act(() => void store.dispatch(setCompTab("boughtWith")));
    const open = () => within(document.querySelector<HTMLElement>("[data-help=along-item]")!);
    expect(open().getByText("ITEM 3")).toBeInTheDocument();
    expect(open().getByRole("button", { name: /^By store/ })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /^ITEM 4/ }));
    expect(open().getByText("ITEM 4")).toBeInTheDocument();
    act(() => void store.dispatch(setCompTab("baskets")));
    act(() => void store.dispatch(setCompTab("boughtWith")));
    expect(open().getByText("ITEM 4")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Leans Pepsi" }));
    expect(screen.getByText("Nothing leans to Pepsi by a point or more")).toBeInTheDocument();
  });

  it("takes a batch of only returns as empty, not as one that didn't load", async () => {
    const good = api.list.getMockImplementation()!;
    const none = { error: 1, msg: "No records returned" };
    api.list.mockImplementation((u, t, ids: string[]) => {
      if (ids[0] === "10-2026-11-29") return Promise.resolve({ data: none });
      if (ids[0] === "10-2026-11-22") return Promise.reject({ response: { status: 400, data: none } });
      return good(u, t, ids);
    });
    const store = draw(false, 1);
    await allRead(store);
    expect(store.getState().dev.itemComps.failedReceipts).toEqual([]);
    expect(api.list).toHaveBeenCalledTimes(4);
  });

  it("keeps an updated search's receipts when the report is left and opened again", async () => {
    const store = draw(false, 1);
    await allRead(store);
    act(() => {
      store.dispatch(startComps({ group: false, id: 11, name: "Oak", weekEnding: "2026-12-05" }));
  store.dispatch(setCompView("report"));
      for (const end of WEEKS) store.dispatch(addCompWeek({ end, week: { codes: ["1", "2"], rows: [] }, stores: {}, names: {}, subs: {}, storeCount: 1 }));
      store.dispatch(setCompTab("baskets"));
    });
    await allRead(store);
    expect(store.getState().dev.itemComps.receiptCodes).toEqual({ A: "1", B: "2" });
    act(() => void store.dispatch(swapCompSides()));
    expect(Object.keys(store.getState().dev.itemComps.receiptParts)).toHaveLength(4);
  });

  it("doesn't say no receipt held the lists when none of them loaded", async () => {
    api.lookup.mockReset().mockRejectedValue(new Error("504"));
    draw(false, 1);
    expect(await screen.findByText("Retry the ones that didn't load")).toBeInTheDocument();
    expect(screen.queryByText(/No receipt held/)).not.toBeInTheDocument();
  });

  it("tries a failed read once more, then leaves it out and says so", async () => {
    const good = api.list.getMockImplementation()!;
    api.list.mockImplementation((u, t, ids: string[]) => (ids[0] === "10-2026-11-29" ? Promise.reject(new Error("504")) : good(u, t, ids)));
    const store = draw(false, 1);
    expect(await screen.findByText(/^1 receipt didn't load/)).toBeInTheDocument();
    expect(api.list).toHaveBeenCalledTimes(5);

    api.list.mockImplementation(good);
    fireEvent.click(screen.getAllByRole("button", { name: "Retry" }).at(-1)!);
    await allRead(store);
    expect(api.list).toHaveBeenCalledTimes(6);
  });
});
