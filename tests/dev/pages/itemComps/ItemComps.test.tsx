import { beforeEach, describe, expect, it, vi } from "vitest";
import { Provider } from "react-redux";
import { MemoryRouter } from "react-router";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { setupStore } from "@/store";
import { resetAppSlice, setToken } from "@/features/appSlice";
import { setSelectedGroup, setSingleDate, setType } from "@/features/searchSlice";
import ItemComps from "@/pages/itemComps/dev/ItemComps";

const api = vi.hoisted(() => ({ lookup: vi.fn(), error: vi.fn(), success: vi.fn() }));
vi.mock("@/api/lossPrevention", () => ({ getProductLookup: api.lookup }));
vi.mock("@/components/toasts/hooks/useToast", () => ({
  useToast: () => ({ success: api.success, error: api.error, warn: vi.fn() }),
}));

const found = (name: string) => ({
  data: { error: 0, products: name === "folgers" ? [] : [{ product_code: name, item_descriptions: [`${name.toUpperCase()} 12PK`], units: 5, baskets: 4 }] },
});

/** jsdom's File has no text(). */
const csvFile = (name: string, text: string) => Object.assign(new File([text], name), { text: () => Promise.resolve(text) });

const draw = () => {
  const store = setupStore();
  store.dispatch(setType("Group"));
  store.dispatch(setSelectedGroup({ ...store.getState().search.selectedGroup, id: 886, group_name: "Marketing" }));
  store.dispatch(setSingleDate("12/05/2026"));
  render(
    <Provider store={store}>
      <MemoryRouter initialEntries={["/item-comps"]}>
        <ItemComps />
      </MemoryRouter>
    </Provider>,
  );
  return store;
};

const type = (list: string, text: string) => fireEvent.change(screen.getByLabelText(`List ${list}`), { target: { value: text } });

describe("the search card", () => {
  beforeEach(() => {
    api.error.mockReset();
    api.success.mockReset();
    api.lookup.mockReset().mockImplementation((...args) => Promise.resolve(found(args[7].searchString)));
  });

  it("finds both lists' items at the card's group and dates, ready to compare", async () => {
    draw();
    type("A", "Coke");
    type("B", "pepsi");
    fireEvent.click(screen.getByRole("button", { name: "Find the items" }));
    expect(await screen.findByText("COKE 12PK")).toBeInTheDocument();
    expect(api.lookup).toHaveBeenCalledTimes(16);
    expect(api.lookup.mock.calls[0].slice(2)).toEqual(["2026-11-08", "2026-11-14", 1, 886, 0, { searchString: "coke" }]);
    expect(screen.getByRole("button", { name: "Compare" })).toBeEnabled();
  });

  it("drops a search still running when the user signs out", async () => {
    const answers: (() => void)[] = [];
    api.lookup.mockImplementation(() => new Promise((r) => answers.push(() => r(found("coke")))));
    const store = draw();
    act(() => void store.dispatch(setToken("one")));
    type("A", "coke");
    fireEvent.click(screen.getByRole("button", { name: "Find the items" }));
    act(() => void store.dispatch(resetAppSlice()));
    // Four weeks at a time: the last four are asked for once the first four answer.
    for (let i = 0; i < 2; i++) await act(async () => answers.splice(0).forEach((answer) => answer()));
    const { searched, lists } = store.getState().dev.itemComps;
    expect([searched, lists[0].searches]).toEqual([null, []]);
  });

  it("won't search a name under 3 letters", () => {
    draw();
    type("A", "co");
    expect(screen.getByText("List A: type at least 3 letters")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Find the items" })).toBeDisabled();
  });

  it("offers shorter forms for a name that found nothing", async () => {
    draw();
    type("A", "folgers");
    fireEvent.keyDown(screen.getByLabelText("List A"), { key: "Enter" });
    expect(await screen.findByRole("button", { name: '"flgr"' })).toBeInTheDocument();
  });

  it("stays on the card and says why when the search fails", async () => {
    api.lookup.mockRejectedValue(new Error("504"));
    draw();
    type("A", "coke");
    fireEvent.click(screen.getByRole("button", { name: "Find the items" }));
    await waitFor(() => expect(api.error).toHaveBeenCalledWith(expect.stringMatching(/^"coke" didn't search/)));
    expect(screen.getByRole("button", { name: "Find the items" })).toBeEnabled();
  });

  it("won't search until a list has something to find", () => {
    draw();
    expect(screen.getByText("Type an item name or add UPCs for at least one list")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Find the items" })).toBeDisabled();
  });

  it("looks up pasted UPCs beside a name, and says which didn't sell", async () => {
    api.lookup.mockImplementation((...args) =>
      Promise.resolve(
        args[7].productCodes
          ? { data: { error: 0, products: [{ product_code: "4900002891", item_descriptions: ["COKE 12PK"], units: 5, baskets: 4 }] } }
          : found(args[7].searchString),
      ),
    );
    const store = draw();
    type("A", "049000028911\n4011");
    type("B", "pepsi");
    expect(screen.getByText("2 UPCs")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Find the items" }));
    expect(await screen.findByText("COKE 12PK")).toBeInTheDocument();
    expect(api.lookup.mock.calls[0][7]).toEqual({ productCodes: ["049000028911", "49000028911", "4900002891", "4011"] });
    expect(api.success).toHaveBeenCalledWith("List A: 2 UPCs added | 1 didn't sell: kept as No sales");
    expect(store.getState().dev.itemComps.lists.map((l) => l.name)).toEqual(["UPC list 1", "Pepsi"]);
    expect(screen.getByRole("button", { name: "Compare" })).toBeEnabled();
  });

  it("reads a CSV into a list named for the file", async () => {
    const store = draw();
    api.lookup.mockResolvedValue({ data: { error: 0, products: [] } });
    const csv = csvFile("pepsi.csv", "Item,UPC\nPepsi,1200000129\n");
    fireEvent.change(screen.getByLabelText("CSV file for List B"), { target: { files: [csv] } });
    expect(await screen.findByText("1 UPC from pepsi.csv")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Find the items" }));
    await waitFor(() => expect(store.getState().dev.itemComps.lists[1].name).toBe("pepsi"));
  });

  it("says when a CSV has no UPCs", async () => {
    draw();
    fireEvent.change(screen.getByLabelText("CSV file for List A"), { target: { files: [csvFile("names.csv", "Item\nPepsi\n")] } });
    expect(await screen.findByText("No UPCs in names.csv")).toBeInTheDocument();
  });
});
