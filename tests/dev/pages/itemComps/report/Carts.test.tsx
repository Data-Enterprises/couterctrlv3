import { beforeEach, describe, expect, it, vi } from "vitest";
import { Provider } from "react-redux";
import { MemoryRouter } from "react-router";
import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { setupStore } from "@/store";
import { addCompWeek, addListSearch, failCompWeek, setCompStore, setCompTab, setCompView, startComps, swapCompSides, tickListItems } from "@/features/dev/devItemCompsSlice";
import ItemComps from "@/pages/itemComps/dev/ItemComps";
import type { BasketSearch } from "@/api/baskets";

const api = vi.hoisted(() => ({ carts: vi.fn(), along: vi.fn(), lookup: vi.fn(), lines: vi.fn() }));
vi.mock("@/api/baskets", async (real) => ({ ...(await real<object>()), getBasketComparison: api.carts, getBoughtWith: api.along }));
vi.mock("@/api/lossPrevention", async (real) => ({ ...(await real<object>()), getProductLookup: api.lookup, getAllTransactionList: api.lines }));
vi.mock("@/api/rollup", () => ({ getRollup: () => new Promise(() => {}) }));
vi.mock("@/api/subMargins", async (real) => ({ ...(await real<object>()), getItemActions: () => new Promise(() => {}) }));
vi.mock("@/components/toasts/hooks/useToast", () => ({
  useToast: () => ({ success: vi.fn(), error: vi.fn(), warn: vi.fn() }),
}));

const NOW = ["2026-11-14", "2026-11-21", "2026-11-28", "2026-12-05"];
const PRIOR = ["2026-10-17", "2026-10-24", "2026-10-31", "2026-11-07"];
const at = { storeid: 10, store_number: "010" };

/**
 * Coke is in 10 baskets a week at $40, and in 8 at $32 in the weeks before. Pepsi is in 5 at $20 throughout.
 * A group's are split between two stores, the same each way: a group's average needs more than one.
 */
const answer = ({ endDate, useGroups }: BasketSearch) => {
  const now = endDate > "2026-11-07";
  const share = useGroups ? 2 : 1;
  const sums = (baskets: number, each: number) => ({ baskets: baskets / share, items: (baskets * 5) / share, spend: (baskets * each) / share, small: 1 / share });
  const list = (baskets: number, each: number) => ({ all: sums(baskets, each), deal: sums(baskets / 2, each + 5), regular: sums(baskets / 2, each - 5) });
  const store = (s: object) => ({ ...s, both: 1 / share, list_a: now ? list(10, 40) : list(8, 32), list_b: list(5, 20) });
  return Promise.resolve({ data: { error: 0, stores: useGroups ? [store(at), store({ storeid: 11, store_number: "011" })] : [store(at)] } });
};
const others = () => Promise.resolve({ data: { error: 0, stores: [{ ...at, codes: ["3", "4"], in_a: [6, 4], in_b: [3, 2] }], names: { "3": "ITEM 3", "4": "ITEM 4" } } });

const sold = (end: string, codes = ["1", "2"]) =>
  addCompWeek({
    end,
    week: { codes, rows: codes.map((code) => ({ code, store: "10|010", priceType: "REG", posted: 5, paid: 5, units: 2, sales: 10 }) as never) },
    stores: { "10|010": { storeid: 10, number: "010", name: "MAPLE" } },
    names: {},
    subs: {},
  });

const draw = (group: boolean, weeks = [...NOW, ...PRIOR], listB = ["2"]) => {
  const store = setupStore();
  store.dispatch(startComps({ group, id: 10, name: "Marketing", weekEnding: "2026-12-05" }));
  store.dispatch(setCompView("report"));
  [["1"], listB].forEach((codes, i) =>
    store.dispatch(
      addListSearch({
        id: `list-${i + 1}`,
        search: { label: i ? "pepsi" : "coke", kind: "name", scope: "", missing: [], items: codes.map((code) => ({ code, name: code, units: 1, carts: 1 })) },
      }),
    ),
  );
  for (const end of weeks) store.dispatch(sold(end, ["1", ...listB]));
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

const calls = () => [api.carts.mock.calls.length, api.along.mock.calls.length];
const allIn = () => waitFor(() => expect(calls()).toEqual([8, 8]));
const part = (help: string) => within(document.querySelector<HTMLElement>(`[data-help=${help}]`)!);
const ends = (f: typeof api.carts) => f.mock.calls.map((c) => (c[2] as BasketSearch).endDate);

describe("loading baskets", () => {
  beforeEach(() => {
    Element.prototype.scrollTo = vi.fn();
    api.carts.mockReset().mockImplementation((_u, _t, body: BasketSearch) => answer(body));
    api.along.mockReset().mockImplementation(others);
  });

  it("asks a week at a time: the last 4, the prior 4, then what else was in them", async () => {
    draw(true);
    await allIn();
    const newest = [...NOW].reverse().concat([...PRIOR].reverse());
    expect(ends(api.carts)).toEqual(newest);
    expect(ends(api.along)).toEqual(newest);
    expect(Math.min(...api.along.mock.invocationCallOrder)).toBeGreaterThan(Math.max(...api.carts.mock.invocationCallOrder));
    expect(api.carts.mock.calls[0][2]).toEqual({
      startDate: "2026-11-29",
      endDate: "2026-12-05",
      useGroups: 1,
      singleStore: 0,
      searchValue: 10,
      list_a: ["1"],
      list_b: ["2"],
      regular_prices: { "10|010|1": 5, "10|010|2": 5 },
    });
    expect(api.along.mock.calls[0][2]).not.toHaveProperty("regular_prices");
  });

  it("shows each basket against the prior 4 weeks, and the deal gap with what it was", async () => {
    draw(true);
    await allIn();
    const each = part("each-cart");
    await waitFor(() => expect(each.getByRole("button", { name: /^Average spend/ })).toHaveTextContent("$40.00+25.0%$20.000.0%"));
    expect(screen.getByText("Coke baskets").parentElement?.parentElement).toHaveTextContent("40+25.0% vs prior 32");
    const block = part("cart-slides").getAllByText("vs regular", { exact: false })[0].parentElement!;
    expect(block).toHaveTextContent(
      "CokeSee baskets ›+$10.00on deal vs regularBaskets on deal50.0%20 of 40Last 4 wksPrior 4 wks$45.00$35.00DealRegularPrior 4 weeks$37.00$27.00Change+21.6%+29.6%Baskets2020",
    );
    // Upright bars over the columns, each under its figure, beside a pale one for the weeks before, on one scale for both lists: Coke's $45 deal is the top.
    const heights = (attr: string, kind: string) => [...document.querySelectorAll<HTMLElement>(`[data-${attr}=${kind}]`)].map((b) => b.style.height);
    expect(heights("bar", "deal").slice(0, 2)).toEqual(["44px", `${(25 / 45) * 44}px`]);
    expect(heights("bar", "regular").slice(0, 2)).toEqual([`${(35 / 45) * 44}px`, `${(15 / 45) * 44}px`]);
    expect(heights("prior", "deal")[0]).toBe(`${(37 / 45) * 44}px`);
    expect(heights("prior", "regular")[0]).toBe(`${(27 / 45) * 44}px`);
    expect(block.querySelector<HTMLElement>("[data-share=deal]")?.style.width).toBe("50%");
  });

  it("shows the last 4 weeks while the prior 4 weeks of sales load", async () => {
    const store = draw(true, NOW);
    expect(await screen.findByText("Coke baskets")).toBeInTheDocument();
    expect(calls()).toEqual([4, 0]);
    expect(screen.getAllByText("Prior loading").length).toBeGreaterThan(0);
    act(() => PRIOR.forEach((end) => void store.dispatch(sold(end))));
    await allIn();
  });

  it("waits for every week of item sales, which say what a deal is", async () => {
    const store = draw(false, NOW.slice(1));
    act(() => void store.dispatch(failCompWeek(NOW[0])));
    expect(screen.getByText("No baskets yet")).toBeInTheDocument();
    expect(api.carts).not.toHaveBeenCalled();
    act(() => void store.dispatch(sold(NOW[0])));
    await waitFor(() => expect(calls()).toEqual([4, 0]));
  });

  it("gets Bought with for the last 4 weeks when the prior 4 can't be had", async () => {
    const store = draw(false, NOW);
    act(() => void store.dispatch(failCompWeek(PRIOR[0])));
    await waitFor(() => expect(calls()).toEqual([4, 4]));
    act(() => void store.dispatch(setCompTab("boughtWith")));
    expect((await screen.findAllByText("ITEM 3")).length).toBeGreaterThan(0);
  });

  it("keeps the baskets, turned round, when A and B are swapped, and asks again for other items", async () => {
    const store = draw(false, undefined, ["2", "5"]);
    await allIn();
    await waitFor(() => expect(Object.keys(store.getState().dev.itemComps.alongWeeks)).toHaveLength(8));
    act(() => void store.dispatch(swapCompSides()));
    expect(store.getState().dev.itemComps.cartWeeks["2026-12-05"][0].B.all.carts).toBe(10);
    expect(store.getState().dev.itemComps.alongWeeks["2026-12-05"][0].B).toEqual([6, 4]);
    expect(calls()).toEqual([8, 8]);
    act(() => void store.dispatch(tickListItems({ id: "list-2", codes: ["5"], on: false })));
    await waitFor(() => expect(calls()).toEqual([16, 16]));
    expect((api.carts.mock.calls[8][2] as BasketSearch).list_a).toEqual(["2"]);
  });

  it("says when a week didn't load, and asks for only that one again", async () => {
    api.carts.mockImplementation((_u, _t, body: BasketSearch) => (body.endDate === "2026-11-28" ? Promise.resolve({ data: { error: 1, msg: "Nope" } }) : answer(body)));
    draw(false);
    expect(await screen.findByText("Some of the basket weeks didn't load, so there are no basket totals yet.")).toBeInTheDocument();
    await waitFor(() => expect(calls()).toEqual([8, 7]));
    api.carts.mockImplementation((_u, _t, body: BasketSearch) => answer(body));
    fireEvent.click(screen.getByRole("button", { name: "Retry" }));
    expect(await screen.findByText("Coke baskets")).toBeInTheDocument();
    await waitFor(() => expect(calls()).toEqual([9, 8]));
    expect(ends(api.along).at(-1)).toBe("2026-11-28");
  });

  it("says when the lists are too long to ask about", () => {
    draw(false, undefined, Array.from({ length: 2000 }, (_, i) => `9${i}`));
    expect(screen.getByText("Baskets takes up to 2,000 items in the two lists together. These have 2,001.")).toBeInTheDocument();
    expect(api.carts).not.toHaveBeenCalled();
  });

  it("opens the slide of the measure picked, and lists the stores only for a whole group", async () => {
    const store = draw(true);
    await allIn();
    const slides = part("cart-slides");
    expect(slides.getAllByText("Store")).toHaveLength(3);
    fireEvent.click(screen.getByRole("button", { name: /^Small baskets\s*1 to 3 items/ }));
    expect(slides.getByRole("button", { name: "Small baskets" })).toHaveAttribute("aria-current", "true");
    fireEvent.click(slides.getByRole("button", { name: "Average items" }));
    expect(screen.getByRole("button", { name: /^Average items\s*per basket/ })).toHaveAttribute("aria-pressed", "true");
    act(() => void store.dispatch(setCompStore("10|010")));
    expect(slides.queryByText("Store")).not.toBeInTheDocument();
  });

  it("opens the item picked in Bought with, and keeps it when the tab is left", async () => {
    const store = draw(true);
    act(() => void store.dispatch(setCompTab("boughtWith")));
    await screen.findByText("In the same baskets");
    const open = () => part("along-item");
    expect(open().getByText("ITEM 3")).toBeInTheDocument();
    expect(open().getByRole("button", { name: /^By store/ })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /^ITEM 4/ }));
    act(() => void store.dispatch(setCompTab("baskets")));
    act(() => void store.dispatch(setCompTab("boughtWith")));
    expect(open().getByText("ITEM 4")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Leans Pepsi" }));
    expect(screen.getByText("Nothing leans to Pepsi by a point or more")).toBeInTheDocument();
  });

  it("lists a list's baskets at the store, biggest first, beside the receipt of the one picked", async () => {
    const line = (sale: string, n: number, code: string, price_type: string, qty: number, total_sales: number) => ({
      sale_id: sale, transaction_id: sale, line_number: n, product_code: code, product_description: `ITEM ${code}`, price_type, qty, weight: 0, total_sales,
      total_rounded_tax: 0, net_sales: total_sales, coupon_amount: 0, sale_type: "Sale", sale_date: "2026-12-01", terminal: "3", storeid: 10, store_number: "010",
      store_name: "MAPLE", store_city: "", store_state: "", store_phone: "", store_zipcode: null, store_address: null, cashier_number: 1, cashier_name: "A",
      sale_start_time: "101500", sale_end_time: "101900", is_discounted: 0, is_coupon: 0, fs: 0, fsa: 0, wic: 0, scalable: 0, brand: null, size: "",
    });
    draw(false);
    await allIn();
    // Set after the load: the lists' own searches use the same lookup.
    api.lookup.mockReset().mockResolvedValue({ data: { error: 0, transaction_ids: ["10-100-3-12-1-2026", "10-101-3-12-1-2026"] } });
    api.lines.mockReset().mockResolvedValue({
      data: { error: 0, transactions: [line("10-100-3-12-1-2026", 1, "1", "Sale", 1, 4), line("10-101-3-12-1-2026", 1, "1", "REG", 1, 5), line("10-101-3-12-1-2026", 2, "8", "REG", 136, 615.76)] },
    });
    fireEvent.click(part("cart-slides").getAllByRole("button", { name: "See baskets ›" })[0]);
    const window = within(await screen.findByRole("dialog", { name: "Coke baskets" }));
    expect(api.lookup.mock.calls[0].slice(2, 8)).toEqual(["2026-11-08", "2026-12-05", 0, 10, 1, { productCodes: ["1"] }]);
    await waitFor(() => expect(window.getByRole("button", { name: "All 2" })).toBeInTheDocument());
    expect(window.getByRole("button", { name: /Register 3 \| Sale 101/ })).toHaveTextContent("12/01RegRegister 3 | Sale 101137$620.76");
    // The list's own line is marked; the search and the list toggle narrow the lines, not the total.
    expect(window.getByText("ITEM 1").closest("[data-marked]")).not.toBeNull();
    expect(window.getByText("ITEM 8").closest("[data-marked]")).toBeNull();
    fireEvent.change(window.getByPlaceholderText("Search the receipt"), { target: { value: "item 8" } });
    expect(window.queryByText("ITEM 1")).not.toBeInTheDocument();
    expect(window.getByText("ITEM 8")).toBeInTheDocument();
    fireEvent.change(window.getByPlaceholderText("Search the receipt"), { target: { value: "" } });
    fireEvent.click(window.getByRole("button", { name: "Coke items 1" }));
    expect(window.queryByText("ITEM 8")).not.toBeInTheDocument();
    expect(window.getByText("ITEM 1")).toBeInTheDocument();
    expect(window.getByText(/Total/)).toHaveTextContent("Total $620.76");
    fireEvent.click(window.getByRole("button", { name: "Coke items 1" }));
    fireEvent.click(window.getByRole("button", { name: "Deal 1" }));
    expect(window.queryByRole("button", { name: /Sale 101/ })).not.toBeInTheDocument();
    expect(window.getByRole("button", { name: /Sale 100/ })).toHaveAttribute("aria-pressed", "true");
  });

  it("asks for a store before it lists baskets on a whole group", async () => {
    draw(true);
    await allIn();
    const see = part("cart-slides").getAllByRole("button", { name: "See baskets ›" })[0];
    expect(see).toBeDisabled();
    expect(see).toHaveAttribute("title", "Pick a store to see its baskets");
  });
});
