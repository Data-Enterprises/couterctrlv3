import { beforeEach, describe, expect, it, vi } from "vitest";
import { Provider } from "react-redux";
import { MemoryRouter } from "react-router";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { setupStore } from "@/store";
import { startComps } from "@/features/dev/devItemCompsSlice";
import Lists from "@/pages/itemComps/dev/lists/Lists";

const lookup = vi.hoisted(() => vi.fn());
vi.mock("@/api/lossPrevention", () => ({ getProductLookup: lookup }));
vi.mock("@/components/toasts/hooks/useToast", () => ({
  useToast: () => ({ success: vi.fn(), error: vi.fn(), warn: vi.fn() }),
}));

const product = (product_code: string, name: string, units: number) => ({
  product_code,
  item_descriptions: [name],
  discount_descriptions: null,
  units,
  baskets: units,
});
const answer = (...products: ReturnType<typeof product>[]) => ({ data: { error: 0, products } });

const draw = () => {
  const store = setupStore();
  store.dispatch(startComps({ group: true, id: 886, name: "Marketing", weekEnding: "2026-12-05" }));
  render(
    <Provider store={store}>
      <MemoryRouter initialEntries={["/item-comps"]}>
        <Lists onOpenSearch={() => {}} />
      </MemoryRouter>
    </Provider>,
  );
  return store;
};

const searchFor = (text: string) => {
  fireEvent.change(screen.getByLabelText("Search item names"), { target: { value: text } });
  fireEvent.click(screen.getByRole("button", { name: "Search" }));
};

describe("Your lists", () => {
  beforeEach(() => lookup.mockReset());

  it("searches a week to a call, adds the last 4 up, and names the list for its first search", async () => {
    lookup.mockResolvedValue(answer(product("4900002891", "COKE 12PK", 460)));
    draw();
    searchFor("coke");
    expect(await screen.findByText("COKE 12PK")).toBeInTheDocument();
    const starts = ["2026-11-08", "2026-11-15", "2026-11-22", "2026-11-29", "2026-10-11", "2026-10-18", "2026-10-25", "2026-11-01"];
    expect(lookup.mock.calls.map((c) => c[2])).toEqual(starts);
    expect(lookup.mock.calls[0][3]).toBe("2026-11-14");
    expect(screen.getByLabelText("List name")).toHaveValue("Coke");
    expect(screen.getAllByText("1,840")).toHaveLength(2);
    expect(screen.getByText("1 item chosen")).toBeInTheDocument();
  });

  it("takes an unticked item out of the list", async () => {
    lookup.mockResolvedValue(answer(product("1", "PEPSI 12PK", 5), product("2", "MTN DEW 12PK", 4)));
    draw();
    searchFor("pepsi");
    fireEvent.click(await screen.findByLabelText("MTN DEW 12PK"));
    expect(screen.getByText("1 item chosen")).toBeInTheDocument();
  });

  it("drops everything only a discount's name found, and says which discount", async () => {
    const dew = { ...product("2", "MTN DEW 12PK", 4), discount_descriptions: ["DC PEPSI-COLA"] };
    lookup.mockResolvedValue({ data: { error: 0, products: [product("1", "PEPSI 12PK", 5), dew] } });
    draw();
    searchFor("pepsi");
    expect(await screen.findByText("DC PEPSI-COLA")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("checkbox", { name: "Discount 1" }));
    expect(screen.getByText("1 item chosen")).toBeInTheDocument();
    expect(screen.getByRole("checkbox", { name: "MTN DEW 12PK" })).not.toBeChecked();
    expect(screen.getByRole("checkbox", { name: "Item name 1" })).toBeChecked();
  });

  it("offers shorter forms when nothing is found, and searches the one clicked", async () => {
    lookup.mockResolvedValue(answer());
    draw();
    searchFor("folgers");
    fireEvent.click(await screen.findByRole("button", { name: '"flgr"' }));
    await waitFor(() => expect(lookup.mock.calls[8]?.[7]).toEqual({ searchString: "flgr" }));
  });

  it("says when the weeks before didn't search, and keeps what did", async () => {
    lookup.mockImplementation((_u, _t, start: string) => (start === "2026-10-18" ? Promise.reject(new Error("504")) : Promise.resolve(answer(product("1", "COKE", 5)))));
    draw();
    searchFor("coke");
    expect(await screen.findByText(/^Some of the 4 weeks before didn't search/)).toBeInTheDocument();
    expect(screen.getByText("COKE")).toBeInTheDocument();
  });

  it("won't compare until both lists have items", async () => {
    lookup.mockResolvedValue(answer(product("1", "COKE", 5)));
    const store = draw();
    expect(screen.getByText("List A needs items | List B needs items")).toBeInTheDocument();
    searchFor("coke");
    await screen.findByText("COKE");
    expect(screen.getByRole("button", { name: "Compare" })).toBeDisabled();

    fireEvent.click(screen.getAllByText("Untitled list")[0]);
    lookup.mockResolvedValue(answer(product("1", "COKE", 5), product("2", "PEPSI", 4)));
    searchFor("cola");
    expect(await screen.findByText("Also in Coke")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Compare" }));
    expect(store.getState().dev.itemComps.view).toBe("report");
  });

  it("adds pasted UPCs in the spelling that sold", async () => {
    lookup.mockResolvedValue(answer(product("4900002891", "COKE 12PK", 5)));
    draw();
    fireEvent.click(screen.getByRole("button", { name: "Paste or upload UPCs" }));
    fireEvent.change(screen.getByLabelText("UPCs, one per line"), { target: { value: "049000028911\n4011" } });
    fireEvent.click(screen.getByRole("button", { name: "Add 2 UPCs" }));
    expect(await screen.findByText("COKE 12PK")).toBeInTheDocument();
    expect(screen.getByText("No sales")).toBeInTheDocument();
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("shows every item from every search on All items, saying which search found each", async () => {
    draw();
    lookup.mockResolvedValue(answer(product("1", "PEPSI 12PK", 5), product("2", "MTN DEW 12PK", 4)));
    searchFor("pepsi");
    await screen.findByText("PEPSI 12PK");
    lookup.mockResolvedValue(answer(product("2", "MTN DEW 12PK", 4), product("3", "CODE RED", 3)));
    searchFor("dew");
    await screen.findByText("CODE RED");
    expect(screen.queryByText("PEPSI 12PK")).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "All items 3" }));
    expect(screen.getByText("PEPSI 12PK")).toBeInTheDocument();
    expect(screen.getByText('"pepsi" | "dew"')).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: '"pepsi" 2' }));
    expect(screen.queryByText("CODE RED")).not.toBeInTheDocument();
  });

  it("duplicates, clears and deletes a list from its ⋯ menu, but never the last one", async () => {
    lookup.mockResolvedValue(answer(product("4900002891", "COKE 12PK", 460)));
    const store = draw();
    searchFor("coke");
    await screen.findByText("COKE 12PK");
    fireEvent.click(screen.getByRole("button", { name: "Coke actions" }));
    fireEvent.click(screen.getByRole("menuitem", { name: "Duplicate" }));
    expect(screen.getByLabelText("List name")).toHaveValue("Coke copy");
    fireEvent.click(screen.getByRole("button", { name: "Coke copy actions" }));
    fireEvent.click(screen.getByRole("menuitem", { name: "Clear items" }));
    expect(screen.getByText("No items yet")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Coke copy actions" }));
    fireEvent.click(screen.getByRole("menuitem", { name: "Delete list" }));
    expect(store.getState().dev.itemComps.lists.map((l) => l.name)).toEqual(["Coke", ""]);
    fireEvent.click(screen.getByRole("button", { name: "Untitled list actions" }));
    fireEvent.click(screen.getByRole("menuitem", { name: "Delete list" }));
    fireEvent.click(screen.getByRole("button", { name: "Coke actions" }));
    expect(screen.getByRole("menuitem", { name: "Delete list" })).toBeDisabled();
  });

  it("starts over with two empty lists, and takes a list out of B from its slot", async () => {
    lookup.mockResolvedValue(answer(product("4900002891", "COKE 12PK", 460)));
    const store = draw();
    searchFor("coke");
    await screen.findByText("COKE 12PK");
    fireEvent.click(screen.getByRole("button", { name: "Start over" }));
    expect(store.getState().dev.itemComps.lists.map((l) => l.searches.length)).toEqual([0, 0]);
    fireEvent.click(screen.getByRole("button", { name: "Take Untitled list out of B" }));
    expect(screen.getByText("Pick a list")).toBeInTheDocument();
  });

  it("keeps the first paste when a second is added", async () => {
    draw();
    for (const [upc, name] of [
      ["4900002891", "COKE 12PK"],
      ["1200000129", "PEPSI 12PK"],
    ]) {
      lookup.mockResolvedValue(answer(product(upc, name, 5)));
      fireEvent.click(screen.getByRole("button", { name: "Paste or upload UPCs" }));
      fireEvent.change(screen.getByLabelText("UPCs, one per line"), { target: { value: upc } });
      fireEvent.click(screen.getByRole("button", { name: "Add 1 UPC" }));
      await screen.findByText(name);
    }
    expect(screen.getByText("2 items chosen")).toBeInTheDocument();
  });
});
