import { beforeEach, describe, expect, it, vi } from "vitest";
import { Provider } from "react-redux";
import { MemoryRouter } from "react-router";
import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { setupStore } from "@/store";
import { addListSearch, setCompStore, setCompTab, setCompView, startComps, tickListItems } from "@/features/dev/devItemCompsSlice";
import ItemComps from "@/pages/itemComps/dev/ItemComps";

const actions = vi.hoisted(() => vi.fn());
const rollup = vi.hoisted(() => vi.fn());
vi.mock("@/api/rollup", () => ({ getRollup: rollup }));
vi.mock("@/api/baskets", async (real) => ({ ...(await real<object>()), getBasketComparison: () => new Promise(() => {}) }));
vi.mock("@/api/subMargins", async (real) => ({ ...(await real<object>()), getItemActions: actions }));
vi.mock("@/components/toasts/hooks/useToast", () => ({
  useToast: () => ({ success: vi.fn(), error: vi.fn(), warn: vi.fn() }),
}));

const row = (product_code: string, net_sales: number, store: string) => ({
  storeid: Number(store),
  store_number: store,
  store_name: `STORE ${store}`,
  product_code,
  product_description: `ITEM ${product_code}`,
  price_type: "REG",
  net_sales,
  qty: net_sales,
  weight: 0,
  cost: 0.5,
  net_cost: 0,
  case_size: 1,
  price: 1,
  avg_unit_price: 1,
});

/** 100 of A and 50 of B a week at store 101, 10 of A at 102; half of A's the weeks before. */
const answer = (start: string) => {
  const now = start >= "2026-11-08";
  return { data: { error: 0, store_count: 2, data: [row("1", now ? 100 : 50, "101"), row("2", 50, "101"), row("1", 10, "102")] } };
};

const draw = () => {
  const store = setupStore();
  store.dispatch(startComps({ group: true, id: 886, name: "Marketing", weekEnding: "2026-12-05" }));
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

/** Everything but the baskets, which never answer here. */
const loaded = () =>
  waitFor(() => {
    expect(screen.queryAllByRole("status").filter((s) => s.textContent !== "Loading Baskets")).toEqual([]);
    expect(screen.queryByText("Prior loading")).not.toBeInTheDocument();
  });

describe("the report", () => {
  beforeEach(() => {
    actions.mockReset();
    rollup.mockReset().mockResolvedValue({ data: { error: 0, rows: [] } });
    Element.prototype.scrollTo = vi.fn();
    Element.prototype.scrollIntoView = vi.fn();
  });

  it("adds the four weeks up, for the group and then for one store", async () => {
    actions.mockImplementation((_u, _t, start: string) => Promise.resolve(answer(start)));
    draw();
    await loaded();
    expect(actions).toHaveBeenCalledTimes(8);
    expect(screen.getByText("Coke's share").parentElement?.parentElement).toHaveTextContent("68.8%");
    expect(screen.getByText("Last 4 weeks 11/08 - 12/05 | Prior 10/11 - 11/07")).toBeInTheDocument();
    // 100 | 50 a week against 50 | 50: A's share is up from 50.0% to 66.7%, and both together from 100 to 150.
    expect(screen.getByRole("button", { name: /STORE 101/ })).toHaveTextContent("66.7%+16.7 pts$600+50.0%");
    expect(screen.getByRole("button", { name: /STORE 102/ })).toHaveTextContent("Only A$400.0%");

    fireEvent.click(screen.getByRole("button", { name: /STORE 102/ }));
    expect(screen.getByText("Only Coke")).toBeInTheDocument();
  });

  it("lists the items behind the step picked in What moved", async () => {
    actions.mockImplementation((_u, _t, start: string) => Promise.resolve(answer(start)));
    draw();
    fireEvent.click(screen.getByRole("button", { name: "Open Movement" }));
    expect(await screen.findByText("Coke 1 | Pepsi 0 items")).toBeInTheDocument();
    const [steps, slides] = ["bridges", "movers"].map((h) => within(document.querySelector<HTMLElement>(`[data-help="${h}"]`)!));
    expect(steps.getByRole("button", { name: /^Selling more/ })).toHaveAttribute("aria-pressed", "true");

    fireEvent.click(steps.getByRole("button", { name: /^Stopped/ }));
    expect(slides.getByRole("button", { name: /^Stopped/ })).toHaveAttribute("aria-current", "true");
    expect(screen.getByText("Coke 0 | Pepsi 0 items")).toBeInTheDocument();

    fireEvent.click(slides.getByRole("button", { name: "Previous" }));
    expect(steps.getByRole("button", { name: /^New/ })).toHaveAttribute("aria-pressed", "true");
  });

  it("draws a line for each list, the last 4 weeks first and then all 8, and reads a week out under the mouse", async () => {
    let finish = () => {};
    const held = new Promise<void>((r) => (finish = r));
    actions.mockImplementation((_u, _t, start: string) => (start < "2026-11-08" ? held : Promise.resolve()).then(() => answer(start)));
    const store = draw();
    act(() => void store.dispatch(setCompTab("movement")));
    const chart = await screen.findByRole("img", { name: /^Coke by week: —, —, —, —, \$110, \$110, \$110, \$110\. Pepsi/ });
    finish();
    await waitFor(() => expect(chart).toHaveAccessibleName("Coke by week: $60, $60, $60, $60, $110, $110, $110, $110. Pepsi by week: $50, $50, $50, $50, $50, $50, $50, $50"));
    const weeks = chart.querySelector(".grid-cols-8")!.children;
    expect(weeks).toHaveLength(8);
    fireEvent.mouseMove(weeks[0]);
    expect(screen.getByRole("tooltip")).toHaveTextContent("10/11 - 10/17");
    expect(screen.getByRole("tooltip")).toHaveTextContent("Net sales$60$50");
  });

  it("goes back to the list builder from Edit lists, next to Back", async () => {
    rollup.mockImplementation((_u, _t, _s, start) => Promise.resolve(answer(start)));
    const store = draw();
    const row = screen.getByRole("button", { name: "Edit lists" }).parentElement!;
    expect(within(row).getByRole("button", { name: "Back to the search" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Edit lists" }));
    expect(store.getState().dev.itemComps.view).toBe("lists");
  });

  it("opens its own help panel, which can point at the page's figures", async () => {
    actions.mockImplementation((_u, _t, start: string) => Promise.resolve(answer(start)));
    draw();
    await loaded();
    fireEvent.click(screen.getByRole("button", { name: "About this view" }));
    const panel = within(screen.getByRole("complementary", { name: "Help" }));
    fireEvent.click(panel.getByText("See which list is ahead"));
    expect(panel.getByText("Read the figures on top")).toBeInTheDocument();
    expect(panel.getByText("Weeks used").parentElement).toHaveTextContent("every change is against the prior 4");
    expect(document.querySelector("iframe")).toBeNull();
  });

  it("keeps a row for the store picked when it sold neither list", async () => {
    actions.mockImplementation((_u, _t, start: string) => Promise.resolve(answer(start)));
    const store = draw();
    await loaded();
    act(() => void store.dispatch(setCompStore("102|102")));
    act(() => void store.dispatch(tickListItems({ id: "list-1", codes: ["1"], on: false })));
    expect(screen.getByRole("button", { name: /^STORE 102/, pressed: true })).toHaveTextContent("No sales");
  });

  it("leaves the weeks before out when they didn't load, and asks for only those weeks again", async () => {
    actions.mockImplementation((_u, _t, start: string) => (start < "2026-11-08" ? Promise.reject(new Error("504")) : Promise.resolve(answer(start))));
    const store = draw();
    act(() => void store.dispatch(setCompTab("movement")));
    expect(await screen.findByText(/^The prior 4 weeks didn't load. Those figures/)).toBeInTheDocument();
    expect(screen.getAllByText("Prior didn't load")).toHaveLength(5);
    expect(screen.queryByText(/vs prior (?!4 weeks)/)).not.toBeInTheDocument();
    expect(screen.getByText("The prior 4 weeks didn't load")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /^Selling more/ })).toBeDisabled();

    actions.mockClear();
    actions.mockImplementation((_u, _t, start: string) => Promise.resolve(answer(start)));
    fireEvent.click(screen.getByRole("button", { name: "Retry" }));
    await loaded();
    expect(actions).toHaveBeenCalledTimes(4);
  });

  it("reads the vendors once the last 4 weeks of item sales are in, whichever tab is open", async () => {
    let finish = () => {};
    const held = new Promise<void>((r) => (finish = r));
    // The weeks before never answer, and don't hold the vendors up.
    actions.mockImplementation((_u, _t, start: string) => (start < "2026-11-08" ? new Promise(() => {}) : held.then(() => answer(start))));
    const store = draw();
    await waitFor(() => expect(actions).toHaveBeenCalled());
    expect(rollup).not.toHaveBeenCalled();
    act(() => void store.dispatch(setCompTab("deals")));
    finish();
    await waitFor(() => expect(Object.keys(store.getState().dev.itemComps.vendorWeeks)).toHaveLength(8));
    expect(rollup).toHaveBeenCalledTimes(8);
    expect(rollup.mock.calls[0][2]).toMatchObject({ by: "vendor", endDate: "2026-12-05" });
  });

  it("shows no totals when one of its own weeks didn't load", async () => {
    actions.mockImplementation((_u, _t, start: string) => (start === "2026-11-15" ? Promise.reject(new Error("504")) : Promise.resolve(answer(start))));
    draw();
    expect(await screen.findByText("No totals yet")).toBeInTheDocument();
    expect(screen.queryByText("Whole group")).not.toBeInTheDocument();
  });
});
