import { beforeEach, describe, expect, it, vi } from "vitest";
import { Provider } from "react-redux";
import { MemoryRouter } from "react-router";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { setupStore } from "@/store";
import { addListSearch, startComps } from "@/features/dev/devItemCompsSlice";
import ItemComps from "@/pages/itemComps/dev/ItemComps";

const actions = vi.hoisted(() => vi.fn());
vi.mock("@/api/subMargins", async (real) => ({ ...(await real<object>()), getItemActions: actions }));
vi.mock("@/api/rollup", () => ({ getRollup: () => new Promise(() => {}) }));
vi.mock("@/api/lossPrevention", () => ({ getProductLookup: () => new Promise(() => {}), getTransactionList: vi.fn() }));
vi.mock("@/components/toasts/hooks/useToast", () => ({
  useToast: () => ({ success: vi.fn(), error: vi.fn(), warn: vi.fn() }),
}));

const SUBS: Record<string, string> = { FOLGERS: "Grocery", FILTERS: "Grocery", CREAMER: "Dairy", "ZYN COFFEE": "Tobacco", "OLD ZYN": "Tobacco", LIPTON: "Grocery" };
const sale = (product_code: string) => ({
  storeid: 10,
  store_number: "010",
  store_name: "MAPLE",
  product_code,
  product_description: product_code,
  sub_department: 1,
  sub_department_description: SUBS[product_code],
  price_type: "REG",
  net_sales: 10,
  qty: 10,
  weight: 0,
  cost: 0.5,
  net_cost: 0,
  case_size: 1,
  price: 1,
  avg_unit_price: 1,
});
/** Everything sells every week, but OLD ZYN only in the weeks before. */
const answer = (start: string, codes: string[]) => ({
  data: { error: 0, store_count: 1, data: codes.filter((c) => c !== "OLD ZYN" || start < "2026-11-08").map(sale) },
});

const draw = () => {
  const store = setupStore();
  store.dispatch(startComps({ group: true, id: 886, name: "Marketing", weekEnding: "2026-12-05" }));
  const add = (id: string, label: string, names: string[]) =>
    store.dispatch(addListSearch({ id, search: { label, kind: "name", scope: "", missing: [], items: names.map((name) => ({ code: name, name, units: 1, carts: 1 })) } }));
  add("list-1", "coffee", ["FOLGERS", "FILTERS", "CREAMER", "ZYN COFFEE", "OLD ZYN"]);
  add("list-2", "tea", ["LIPTON"]);
  render(
    <Provider store={store}>
      <MemoryRouter initialEntries={["/item-comps"]}>
        <ItemComps />
      </MemoryRouter>
    </Provider>,
  );
  return store;
};
const tag = (name: string) => screen.findByRole("checkbox", { name });

describe("sub departments in Your lists", () => {
  beforeEach(() => {
    actions.mockReset().mockImplementation((...args) => Promise.resolve(answer(args[2], args[7])));
    Element.prototype.scrollTo = vi.fn();
  });

  it("leaves a whole one out of the list, and shows when only part of one is in", async () => {
    draw();
    fireEvent.click(await tag("Tobacco 2"));
    expect(screen.getByText("3 items chosen")).toBeInTheDocument();
    expect(screen.getByRole("checkbox", { name: "ZYN COFFEE" })).not.toBeChecked();

    fireEvent.click(screen.getByRole("checkbox", { name: "FILTERS" }));
    expect(await tag("Grocery 1 of 2")).toBePartiallyChecked();
    fireEvent.click(await tag("Tobacco 2"));
    expect(screen.getByText("4 items chosen")).toBeInTheDocument();
  });

  it("keeps it left out when an item in it only sold in the weeks before", async () => {
    let finish = () => {};
    const held = new Promise<void>((r) => (finish = r));
    actions.mockImplementation((...args) => (args[2] < "2026-11-08" ? held : Promise.resolve()).then(() => answer(args[2], args[7])));
    draw();
    fireEvent.click(await tag("Tobacco 1"));
    expect(screen.getByText("4 items chosen")).toBeInTheDocument();
    finish();
    expect(await tag("Tobacco 2")).not.toBeChecked();
    expect(screen.getByText("3 items chosen")).toBeInTheDocument();
  });

  it("reads each week once: ticking doesn't start it again, and Compare already has the sales", async () => {
    const store = draw();
    await tag("Tobacco 2");
    await waitFor(() => expect(Object.keys(store.getState().dev.itemComps.weekRows)).toHaveLength(8));
    fireEvent.click(await tag("Tobacco 2"));
    fireEvent.click(screen.getByRole("button", { name: "Compare" }));
    expect(await screen.findByText("Coffee's share")).toBeInTheDocument();
    expect(actions).toHaveBeenCalledTimes(8);
  });

  it("says when they didn't load, still compares, and reads them again", async () => {
    actions.mockRejectedValue(new Error("504"));
    draw();
    expect(await screen.findByText(/^Sub departments didn't load/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Compare" })).toBeEnabled();
    actions.mockImplementation((...args) => Promise.resolve(answer(args[2], args[7])));
    fireEvent.click(screen.getByRole("button", { name: "Retry" }));
    expect(await tag("Tobacco 2")).toBeChecked();
    await waitFor(() => expect(screen.queryByText(/departments didn't load/)).not.toBeInTheDocument());
  });
});
