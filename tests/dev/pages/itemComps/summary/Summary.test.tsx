import { beforeEach, describe, expect, it, vi } from "vitest";
import { Provider } from "react-redux";
import { MemoryRouter } from "react-router";
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { setupStore } from "@/store";
import { addListSearch, setCompView, startComps } from "@/features/dev/devItemCompsSlice";
import ItemComps from "@/pages/itemComps/dev/ItemComps";

const api = vi.hoisted(() => ({ actions: vi.fn(), rollup: vi.fn(), lookup: vi.fn(), list: vi.fn() }));
vi.mock("@/api/subMargins", async (real) => ({ ...(await real<object>()), getItemActions: api.actions }));
vi.mock("@/api/rollup", () => ({ getRollup: api.rollup }));
vi.mock("@/api/lossPrevention", () => ({ getProductLookup: api.lookup, getTransactionList: api.list }));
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
const line = (sale_id: string, product_code: string) => ({
  ...at,
  sale_id,
  product_code,
  product_description: `ITEM ${product_code}`,
  price_type: "REG",
  qty: 1,
  total_sales: 10,
  total_rounded_tax: 0,
});
const ok = (data: object) => Promise.resolve({ data: { error: 0, ...data } });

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
const reads = () => [api.actions, api.rollup, api.lookup, api.list].map((f) => f.mock.calls.length);

describe("the Summary tab", () => {
  beforeEach(() => {
    Element.prototype.scrollTo = vi.fn();
    api.rollup.mockReset().mockImplementation(() => ok({ rows: ["1", "2"].map((v) => ({ ...at, key: v, name: `Vendor ${v}`, net_sales: 100, cogs: 50 })) }));
    api.lookup.mockReset().mockImplementation((_u, _t, start: string) => ok({ transaction_ids: [`10-${start}`] }));
    api.list.mockReset().mockImplementation((_u, _t, ids: string[]) => ok({ total_pages: 1, transactions: ids.flatMap((id) => [line(id, "1"), line(id, "3"), line(`${id}-b`, "2")]) }));
    api.actions.mockReset();
  });

  it("fills every card, and leaves the other tabs nothing to load", async () => {
    draw(false, 1);
    expect(card("Deals").getByRole("status")).toHaveTextContent("Loading Deals");
    expect(await card("Deals").findByText("40.0%")).toBeInTheDocument();
    expect(await card("Baskets").findByText("average basket")).toBeInTheDocument();
    expect(card("Baskets").getByText("ITEM 3")).toBeInTheDocument();
    expect(await card("Vendors").findByText("Vendor 1")).toBeInTheDocument();
    expect(card("Movement").getByText("Prior 4 weeks")).toBeInTheDocument();
    await waitFor(() => expect(reads()).toEqual([8, 8, 4, 4]));

    for (const tab of ["Movement", "Deals", "Baskets", "Bought with", "Vendors"]) fireEvent.click(screen.getByRole("button", { name: tab }));
    expect(screen.getByText("Behind each list")).toBeInTheDocument();
    expect(reads()).toEqual([8, 8, 4, 4]);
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

  it("asks before reading a big group's receipts, and can stop them", async () => {
    let finish = () => {};
    const held = new Promise<void>((r) => (finish = r));
    api.list.mockImplementation(() => held.then(() => ok({ total_pages: 1, transactions: [] })));
    draw(true, 64);
    const load = await card("Baskets").findByRole("button", { name: "Load baskets" });
    expect(api.lookup).not.toHaveBeenCalled();
    fireEvent.click(load);
    expect(await card("Baskets").findByText("0 of 4 receipts read")).toBeInTheDocument();
    expect(card("Baskets").getByRole("status")).toHaveTextContent("Loading Baskets");
    fireEvent.click(card("Baskets").getByRole("button", { name: "Stop" }));
    expect(card("Baskets").getByRole("button", { name: "Load the rest" })).toBeInTheDocument();
    expect(card("Baskets").queryByRole("status")).not.toBeInTheDocument();
    finish();
  });

  it("says when the vendors or receipts didn't load, and reads them again on Retry", async () => {
    const [rows, ids] = [api.rollup.getMockImplementation()!, api.lookup.getMockImplementation()!];
    api.rollup.mockImplementation(() => Promise.reject(new Error("504")));
    api.lookup.mockImplementation(() => Promise.reject(new Error("504")));
    draw(false, 1);
    const vendors = await card("Vendors").findByRole("button", { name: "Retry" });
    const baskets = await card("Baskets").findByRole("button", { name: "Retry" });
    api.rollup.mockImplementation(rows);
    api.lookup.mockImplementation(ids);
    fireEvent.click(vendors);
    fireEvent.click(baskets);
    expect(await card("Vendors").findByText("Vendor 1")).toBeInTheDocument();
    expect(await card("Baskets").findByText("average basket")).toBeInTheDocument();
  });
});
