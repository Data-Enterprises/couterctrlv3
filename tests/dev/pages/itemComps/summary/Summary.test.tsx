import { beforeEach, describe, expect, it, vi } from "vitest";
import { Provider } from "react-redux";
import { MemoryRouter } from "react-router";
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { setupStore } from "@/store";
import { addListSearch, setCompView, startComps } from "@/features/dev/devItemCompsSlice";
import ItemComps from "@/pages/itemComps/dev/ItemComps";

const api = vi.hoisted(() => ({ actions: vi.fn(), rollup: vi.fn(), carts: vi.fn(), along: vi.fn() }));
vi.mock("@/api/subMargins", async (real) => ({ ...(await real<object>()), getItemActions: api.actions }));
vi.mock("@/api/rollup", () => ({ getRollup: api.rollup }));
vi.mock("@/api/baskets", async (real) => ({ ...(await real<object>()), getBasketComparison: api.carts, getBoughtWith: api.along }));
vi.mock("@/components/toasts/hooks/useToast", () => ({
  useToast: () => ({ success: vi.fn(), error: vi.fn(), warn: vi.fn() }),
}));

const at = { storeid: 10, store_number: "010", store_name: "MAPLE" };
const sale = (product_code: string, net_sales: number, price_type: string, price: number) => ({
  ...at,
  product_code,
  product_description: `ITEM ${product_code}`,
  price_type,
  net_sales,
  qty: net_sales / price,
  weight: 0,
  cost: 1,
  net_cost: 0,
  case_size: 1,
  price: 10,
  avg_unit_price: price,
  vendor_id: product_code,
  vendor_name: `Vendor ${product_code}`,
});
const ok = (data: object) => Promise.resolve({ data: { error: 0, ...data } });
/** Each list is in 10 baskets a week, at $40 now and $32 before, split between two stores: a group's average needs more than one. */
const baskets = ({ endDate }: { endDate: string }) => {
  const sums = { baskets: 5, items: 25, spend: endDate > "2026-11-07" ? 200 : 160, small: 0.5 };
  const list = { all: sums, deal: sums, regular: sums };
  const store = (s: object) => ({ ...s, both: 0.5, list_a: list, list_b: list });
  return ok({ stores: [store(at), store({ storeid: 11, store_number: "011", store_name: "OAK" })] });
};
const others = () => ok({ stores: [{ ...at, codes: ["3"], in_a: [5], in_b: [1] }], names: { "3": "ITEM 3" } });

const draw = (group: boolean, storeCount: number) => {
  api.actions.mockImplementation(() => ok({ store_count: storeCount, data: [sale("1", 60, "REG", 10), sale("1", 40, "SALE", 5), sale("2", 50, "REG", 10)] }));
  const store = setupStore();
  store.dispatch(startComps({ group, id: 10, name: "Maple", weekEnding: "2026-12-05" }));
  store.dispatch(setCompView("report"));
  ["1", "2"].forEach((code, i) =>
    store.dispatch(
      addListSearch({
        id: `list-${i + 1}`,
        search: { label: i ? "pepsi" : "coke", kind: "name", scope: "", missing: [], items: [{ code, name: code, units: 1, carts: 1 }] },
      }),
    ),
  );
  render(
    <Provider store={store}>
      <MemoryRouter initialEntries={["/item-comps"]}>
        <ItemComps />
      </MemoryRouter>
    </Provider>,
  );
  return store;
};
const card = (name: string) => within(screen.getByRole("region", { name }));
const reads = () => [api.actions, api.rollup, api.carts, api.along].map((f) => f.mock.calls.length);

describe("the Summary tab", () => {
  beforeEach(() => {
    Element.prototype.scrollTo = vi.fn();
    api.rollup.mockReset().mockImplementation(() => ok({ rows: ["1", "2"].map((v) => ({ ...at, key: v, name: `Vendor ${v}`, net_sales: 100, cogs: 50 })) }));
    api.carts.mockReset().mockImplementation((_u, _t, body) => baskets(body));
    api.along.mockReset().mockImplementation(others);
    api.actions.mockReset();
  });

  it("fills every card, and leaves the other tabs nothing to load", async () => {
    draw(false, 1);
    expect(card("Deals").getByRole("status")).toHaveTextContent("Loading Deals");
    expect(await card("Deals").findByText("40.0%")).toBeInTheDocument();
    expect(await card("Baskets").findByText("ITEM 3")).toBeInTheDocument();
    expect(card("Baskets").getAllByText("$40.00")).toHaveLength(2);
    expect(card("Baskets").getAllByText("$32.00")).toHaveLength(2);
    expect(await card("Vendors").findByText("Vendor 1")).toBeInTheDocument();
    expect(card("Movement").getByText("Prior 4 weeks")).toBeInTheDocument();
    await waitFor(() => expect(reads()).toEqual([8, 8, 8, 8]));

    for (const tab of ["Movement", "Deals", "Baskets", "Bought with", "Vendors"]) fireEvent.click(screen.getByRole("button", { name: tab }));
    expect(screen.getByText("Behind each list")).toBeInTheDocument();
    expect(reads()).toEqual([8, 8, 8, 8]);
  });

  it("reads a week's figures out for both lists under the mouse", async () => {
    draw(false, 1);
    await card("Deals").findByText("40.0%");
    const [columns] = card("Movement").getAllByRole("img");
    expect(screen.queryByText("Share of both lists")).not.toBeInTheDocument();
    fireEvent.mouseMove(columns.firstElementChild!);
    const tip = screen.getByText("Share of both lists").parentElement!;
    expect(tip).toHaveTextContent("Net sales$100$50");
    expect(tip).toHaveTextContent("Share of both lists66.7%33.3%");
    expect(tip).toHaveTextContent("Vs week before");
    fireEvent.mouseLeave(columns);
    expect(screen.queryByText("Share of both lists")).not.toBeInTheDocument();
  });

  it("draws the last 4 weeks while the prior 4 load", async () => {
    draw(false, 1);
    const real = api.actions.getMockImplementation()!;
    api.actions.mockImplementation((...args: unknown[]) => ((args[2] as string) < "2026-11-08" ? new Promise(() => {}) : real(...args)));
    expect(await card("Deals").findByText("40.0%")).toBeInTheDocument();
    expect(card("Movement").getAllByRole("img")).toHaveLength(1);
    expect(card("Movement").getByText("Prior 4 weeks")).toBeInTheDocument();
    expect(card("Movement").getByText("Biggest gain")).toBeInTheDocument();
    expect(card("Movement").getByRole("status")).toHaveTextContent("Loading Movement");
  });

  it("shows the baskets of a big group without asking, and their last line once Bought with is in", async () => {
    let finish = () => {};
    const held = new Promise<void>((r) => (finish = r));
    api.along.mockImplementation(() => held.then(others));
    draw(true, 64);
    expect(await card("Baskets").findAllByText("$32.00")).toHaveLength(2);
    expect(card("Baskets").queryByText("ITEM 3")).not.toBeInTheDocument();
    finish();
    expect(await card("Baskets").findByText("ITEM 3")).toBeInTheDocument();
  });

  it("says when the vendors or baskets didn't load, and reads them again on Retry", async () => {
    const [rows, sums] = [api.rollup.getMockImplementation()!, api.carts.getMockImplementation()!];
    api.rollup.mockImplementation(() => Promise.reject(new Error("504")));
    api.carts.mockImplementation(() => Promise.reject(new Error("504")));
    draw(false, 1);
    const vendors = await card("Vendors").findByRole("button", { name: "Retry" });
    const baskets = await card("Baskets").findByRole("button", { name: "Retry" });
    api.rollup.mockImplementation(rows);
    api.carts.mockImplementation(sums);
    fireEvent.click(vendors);
    fireEvent.click(baskets);
    expect(await card("Vendors").findByText("Vendor 1")).toBeInTheDocument();
    expect(await card("Baskets").findByText("average basket")).toBeInTheDocument();
  });
});
