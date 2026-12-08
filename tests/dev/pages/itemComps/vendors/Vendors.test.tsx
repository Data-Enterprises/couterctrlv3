import { describe, expect, it, vi } from "vitest";
import { Provider } from "react-redux";
import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { setupStore } from "@/store";
import { addCompWeek, addListSearch, addVendorWeek, startComps } from "@/features/dev/devItemCompsSlice";
import Vendors from "@/pages/itemComps/dev/vendors/Vendors";

const row = (id: string, name: string, sales: number) => ({ id, name, store: "10|010", sales, costed: sales, cogs: sales / 2 });
const sold = (code: string, vendorId: string, vendorName: string) => ({ code, store: "10|010", vendorId, vendorName, sales: 5, units: 1 }) as never;

describe("the Vendors tab", () => {
  it("sets each list's vendors against each other, and counts the warehouse only when asked", () => {
    Element.prototype.scrollTo = vi.fn();
    const store = setupStore();
    store.dispatch(startComps({ group: false, id: 10, name: "Maple Street", weekEnding: "2026-12-05" }));
    ["1", "2"].forEach((code, i) =>
      store.dispatch(
        addListSearch({
          id: `list-${i + 1}`,
          search: { label: i ? "pepsi" : "coke", kind: "name", scope: "", missing: [], items: [{ code, name: code, units: 1, carts: 1 }] },
        }),
      ),
    );
    const weeks = ["2026-11-14", "2026-11-21", "2026-11-28", "2026-12-05"];
    for (const end of weeks)
      store.dispatch(addVendorWeek({ end, rows: [row("9", "AWG", 600), row("7", "Clark Beverage", 100), row("5", "Frito Lay", 100)] }));
    render(
      <Provider store={store}>
        <Vendors />
      </Provider>,
    );
    // Nothing is known about who supplies a list until its sales are in.
    expect(screen.queryByText("Behind each list")).not.toBeInTheDocument();
    act(() => {
      for (const end of weeks)
        store.dispatch(
          addCompWeek({
            end,
            week: { codes: ["1", "2"], rows: [sold("1", "7", "Clark Beverage"), sold("2", "9", "AWG")] },
            stores: {},
            names: {},subs: {},
            storeCount: 1,
          }),
        );
    });

    const behind = () => document.querySelector("[data-help=behind-lists]")!.textContent;
    const slides = within(document.querySelector<HTMLElement>("[data-help=vendor-slides]")!);
    expect(behind()).toContain("all they sell$400—");
    expect(slides.queryByText("AWG")).not.toBeInTheDocument();
    expect(slides.getByRole("button", { name: /^Coke's/ })).toHaveTextContent("1");

    fireEvent.click(screen.getByLabelText("Leave out the warehouse"));
    expect(behind()).toContain("all they sell$400$2,400");
    expect(slides.getAllByText("AWG")).toHaveLength(2);
  });
});
