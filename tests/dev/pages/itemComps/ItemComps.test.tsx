import { beforeEach, describe, expect, it, vi } from "vitest";
import { Provider } from "react-redux";
import { MemoryRouter } from "react-router";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { setupStore } from "@/store";
import { resetAppSlice, setToken } from "@/features/appSlice";
import { setSelectedGroup, setSingleDate, setType } from "@/features/searchSlice";
import { setCompView } from "@/features/dev/devItemCompsSlice";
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

  it("opens filled in from Back, and a new search replaces A and B and lands on the lists", async () => {
    const store = draw();
    type("A", "Coke");
    type("B", "pepsi");
    fireEvent.click(screen.getByRole("button", { name: "Find the items" }));
    await screen.findByText("COKE 12PK");
    act(() => {
      store.dispatch(setCompView("report"));
    });
    fireEvent.click(screen.getAllByRole("button", { name: "Back to the search" })[0]);
    expect(screen.getByLabelText("List A")).toHaveValue("Coke");
    expect(screen.getByLabelText("List B")).toHaveValue("pepsi");
    type("B", "dew");
    fireEvent.click(screen.getByRole("button", { name: "Find the items" }));
    await waitFor(() => expect(screen.queryByLabelText("List A")).not.toBeInTheDocument());
    const s = store.getState().dev.itemComps;
    expect(s.view).toBe("lists");
    expect(s.lists.map((l) => [l.name, l.searches.map((x) => x.label)])).toEqual([
      ["Coke", ["coke"]],
      ["Dew", ["dew"]],
    ]);
  });

  it("drops a search still running when the user signs out", async () => {
    const answers: (() => void)[] = [];
    api.lookup.mockImplementation(() => new Promise((r) => answers.push(() => r(found("coke")))));
    const store = draw();
    act(() => void store.dispatch(setToken("one")));
    type("A", "coke");
    type("B", "pepsi");
    fireEvent.click(screen.getByRole("button", { name: "Find the items" }));
    act(() => void store.dispatch(resetAppSlice()));
    // Four weeks at a time, for 16 in all.
    for (let i = 0; i < 4; i++) await act(async () => answers.splice(0).forEach((answer) => answer()));
    const { searched, lists } = store.getState().dev.itemComps;
    expect([searched, lists[0].searches]).toEqual([null, []]);
  });

  it("won't search a name under 3 letters", () => {
    draw();
    type("A", "co");
    type("B", "pepsi");
    expect(screen.getByText("List A: type at least 3 letters")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Find the items" })).toBeDisabled();
  });

  const find = () => fireEvent.click(screen.getByRole("button", { name: "Find the items" }));
  const onCard = () => screen.queryByRole("button", { name: "Find the items" }) !== null;
  const drop = (name: string, text: string) => fireEvent.change(screen.getByLabelText("CSV of UPCs"), { target: { files: [csvFile(name, text)] } });
  const product = (code: string, name: string) => ({ product_code: code, item_descriptions: [name], units: 5, baskets: 4 });
  const SHELF = [product("4900002890", "COKE 12PK"), product("4900004256", "COKE ZERO"), product("1200000129", "PEPSI 12PK"), product("1200000999", "PEPSI 2L")];
  /** A store that answers as the server does, by name or by UPC. */
  const shop = () =>
    api.lookup.mockImplementation((...args) => {
      const { searchString, productCodes } = args[7];
      return Promise.resolve({ data: { error: 0, products: SHELF.filter((p) => (productCodes ? productCodes.includes(p.product_code) : p.item_descriptions[0].toLowerCase().includes(searchString))) } });
    });
  const held = (store: ReturnType<typeof draw>) => store.getState().dev.itemComps.lists.map((l) => [l.name, l.searches.flatMap((s) => s.items.map((i) => i.name))]);

  it("stays on the card when a name finds nothing, and takes the shorter form clicked", async () => {
    draw();
    type("A", "coke");
    type("B", "folgers");
    fireEvent.keyDown(screen.getByLabelText("List B"), { key: "Enter" });
    expect(await screen.findByText('No items named "folgers" sold here in these 8 weeks')).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: '"flgr"' }));
    expect(screen.getByLabelText("List B")).toHaveValue("flgr");
    expect(screen.getByLabelText("List A")).toHaveValue("coke");
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    find();
    expect(await screen.findByText("COKE 12PK")).toBeInTheDocument();
  });

  it("asks again for a week that fails, then goes on", async () => {
    let failed = false;
    api.lookup.mockImplementation((...args) => {
      if (args[7].searchString === "pepsi" && !failed) {
        failed = true;
        return Promise.reject(new Error("504"));
      }
      return Promise.resolve(found(args[7].searchString));
    });
    const store = draw();
    type("A", "coke");
    type("B", "pepsi");
    find();
    expect(await screen.findByText("COKE 12PK")).toBeInTheDocument();
    expect(held(store)[1]).toEqual(["Pepsi", ["PEPSI 12PK"]]);
    expect(api.lookup).toHaveBeenCalledTimes(17);
  });

  it("stays on the card, as typed, when one list keeps failing", async () => {
    api.lookup.mockImplementation((...args) => (args[7].searchString === "pepsi" ? Promise.reject(new Error("504")) : Promise.resolve(found(args[7].searchString))));
    const store = draw();
    type("A", "coke");
    type("B", "pepsi");
    find();
    expect(await screen.findByRole("alert")).toHaveTextContent(/^"pepsi" didn't load: .*Try again\.$/);
    expect(screen.getByLabelText("List A")).toHaveValue("coke");
    expect(screen.getByRole("button", { name: "Find the items" })).toBeEnabled();
    expect(store.getState().dev.itemComps.searched).toBeNull();
  });

  it("won't search until both lists have something to find", () => {
    draw();
    type("A", "coke");
    expect(screen.getByText("List B: type an item name or paste UPCs")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Find the items" })).toBeDisabled();
    fireEvent.keyDown(screen.getByLabelText("List A"), { key: "Enter" });
    expect(api.lookup).not.toHaveBeenCalled();
  });

  it("searches each name in a box, into one list", async () => {
    shop();
    const store = draw();
    type("A", "coke 12pk, zero");
    type("B", "pepsi");
    expect(screen.getByText("2 names")).toBeInTheDocument();
    find();
    await waitFor(() => expect(held(store)).toEqual([["Coke 12pk, zero", ["COKE 12PK", "COKE ZERO"]], ["Pepsi", ["PEPSI 12PK", "PEPSI 2L"]]]));
  });

  it("looks up pasted UPCs beside a name, and says which didn't sell", async () => {
    shop();
    const store = draw();
    type("A", "049000028904\n4011");
    type("B", "pepsi");
    expect(screen.getByText("2 UPCs")).toBeInTheDocument();
    find();
    expect(await screen.findByText("COKE 12PK")).toBeInTheDocument();
    expect(api.lookup.mock.calls[0][7]).toEqual({ productCodes: ["049000028904", "49000028904", "4900002890", "4011"] });
    expect(api.success).toHaveBeenCalledWith("List A: 2 UPCs added | 1 didn't sell: kept as No sales");
    expect(store.getState().dev.itemComps.lists.map((l) => l.name)).toEqual(["UPC list 1", "Pepsi"]);
    expect(screen.getByRole("button", { name: "Compare" })).toBeEnabled();
  });

  it("stays on the card when none of the UPCs sold, or both lists are the same", async () => {
    shop();
    draw();
    type("A", "99999999\n88888888");
    type("B", "pepsi");
    find();
    expect(await screen.findByText("None of these UPCs sold here in these 8 weeks")).toBeInTheDocument();
    type("A", "peps");
    find();
    expect(await screen.findByText("These are the same items as List A")).toBeInTheDocument();
    // Changing either list clears it.
    type("A", "coke");
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("tries a short number as a name when no UPC like it sold", async () => {
    api.lookup.mockImplementation((...args) => Promise.resolve({ data: { error: 0, products: args[7].searchString ? [product(`9${args[7].searchString}`, `${args[7].searchString} BOURBON`)] : [] } }));
    const store = draw();
    type("A", "1792");
    type("B", "makers");
    find();
    await waitFor(() => expect(held(store)[0]).toEqual(["1792", ["1792 BOURBON"]]));
  });

  it("picks each list's items out of a CSV by name", async () => {
    shop();
    const store = draw();
    drop("ad.csv", "UPC\n4900002890\n1200000129\n7777777777\n");
    expect(await screen.findByText("3 UPCs")).toBeInTheDocument();
    expect(screen.getByText("List A and List B: type a name to pick its items from ad.csv")).toBeInTheDocument();
    type("A", "coke");
    type("B", "pepsi");
    find();
    await waitFor(() => expect(held(store)).toEqual([["Coke", ["COKE 12PK"]], ["Pepsi", ["PEPSI 12PK"]]]));
    expect(api.success).toHaveBeenCalledWith("1 of 3 UPCs in ad.csv fit neither list");
  });

  it("says when a name sold but isn't in the CSV, and searches everything once it is removed", async () => {
    shop();
    const store = draw();
    drop("ad.csv", "UPC\n4900002890\n");
    await screen.findByText("1 UPC");
    type("A", "coke");
    type("B", "pepsi");
    find();
    expect(await screen.findByText('2 items named "pepsi" sold here, but none are in ad.csv')).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Remove ad.csv" }));
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    find();
    await waitFor(() => expect(held(store)[0]).toEqual(["Coke", ["COKE 12PK", "COKE ZERO"]]));
  });

  it("fills both lists from this page's own export", async () => {
    shop();
    const store = draw();
    drop("both.csv", "List,UPC,Item\nCoke,4900002890,\nCoke,1200000999,\nPepsi,1200000129,\n");
    await waitFor(() => expect(screen.getByLabelText("List A")).toHaveValue("coke"));
    find();
    await waitFor(() => expect(held(store)).toEqual([["Coke", ["COKE 12PK", "PEPSI 2L"]], ["Pepsi", ["PEPSI 12PK"]]]));
  });

  it("stops on a file it can't use until it is removed", async () => {
    draw();
    type("A", "coke");
    type("B", "pepsi");
    drop("names.csv", "Item\nPepsi\n");
    expect(await screen.findByText("No UPCs in names.csv")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Find the items" })).toBeDisabled();
    fireEvent.click(screen.getByRole("button", { name: "Remove names.csv" }));
    expect(screen.getByRole("button", { name: "Find the items" })).toBeEnabled();
    expect(onCard()).toBe(true);
  });
});
