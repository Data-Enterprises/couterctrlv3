import { beforeEach, describe, expect, it, vi } from "vitest";
import { Provider } from "react-redux";
import { MemoryRouter } from "react-router";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { setupStore } from "@/store";
import { setSelectedGroup, setSingleDate, setType } from "@/features/searchSlice";
import ItemComps from "@/pages/itemComps/dev/ItemComps";

const api = vi.hoisted(() => ({ lookup: vi.fn(), error: vi.fn() }));
vi.mock("@/api/lossPrevention", () => ({ getProductLookup: api.lookup }));
vi.mock("@/components/toasts/hooks/useToast", () => ({
  useToast: () => ({ success: vi.fn(), error: api.error, warn: vi.fn() }),
}));

const found = (name: string) => ({
  data: { error: 0, products: name === "folgers" ? [] : [{ product_code: name, item_descriptions: [`${name.toUpperCase()} 12PK`], units: 5, baskets: 4 }] },
});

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

const type = (list: string, text: string) => fireEvent.change(screen.getByLabelText(new RegExp(`List ${list}$`)), { target: { value: text } });

describe("the search card", () => {
  beforeEach(() => {
    api.error.mockReset();
    api.lookup.mockReset().mockImplementation((...args) => Promise.resolve(found(args[7].searchString)));
  });

  it("finds both lists' items at the card's group and dates, ready to compare", async () => {
    draw();
    type("A", "Coke");
    type("B", "pepsi");
    fireEvent.click(screen.getByRole("button", { name: "Find the items" }));
    expect(await screen.findByText("COKE 12PK")).toBeInTheDocument();
    expect(api.lookup).toHaveBeenCalledTimes(6);
    expect(api.lookup.mock.calls[0].slice(2)).toEqual(["2026-11-08", "2026-12-05", 1, 886, 0, { searchString: "coke" }]);
    expect(screen.getByRole("button", { name: "Compare" })).toBeEnabled();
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
    fireEvent.keyDown(screen.getByLabelText(/List A$/), { key: "Enter" });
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

  it("opens empty lists without searching when no name is typed", async () => {
    draw();
    fireEvent.click(screen.getByRole("button", { name: "Start with empty lists" }));
    expect(await screen.findByText("No items yet")).toBeInTheDocument();
    expect(api.lookup).not.toHaveBeenCalled();
  });
});
