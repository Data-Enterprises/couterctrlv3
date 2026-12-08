import { beforeEach, describe, expect, it, vi } from "vitest";
import { Provider } from "react-redux";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { setupStore } from "@/store";
import { addCompWeek, addListSearch, startComps } from "@/features/dev/devItemCompsSlice";
import Vendors from "@/pages/itemComps/dev/vendors/Vendors";

const api = vi.hoisted(() => ({ rollup: vi.fn() }));
vi.mock("@/api/rollup", () => ({ getRollup: api.rollup }));

const row = (key: string, name: string, net_sales: number) => ({ key, name, storeid: 10, store_number: "010", net_sales, cogs: net_sales / 2 });
const sold = (code: string, vendorId: string, vendorName: string) => ({ code, store: "10|010", vendorId, vendorName, sales: 5, units: 1 }) as never;

describe("the Vendors tab", () => {
  beforeEach(() => {
    Element.prototype.scrollTo = vi.fn();
    api.rollup.mockResolvedValue({ data: { error: 0, rows: [row("9", "AWG", 600), row("7", "Clark Beverage", 100), row("5", "Frito Lay", 100)] } });
  });

  it("sets each list's vendors against each other, and counts the warehouse only when asked", async () => {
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
    store.dispatch(
      addCompWeek({
        end: "2026-12-05",
        week: { codes: ["1", "2"], rows: [sold("1", "7", "Clark Beverage"), sold("2", "9", "AWG")] },
        stores: {},
        names: {},
        storeCount: 1,
      }),
    );
    render(
      <Provider store={store}>
        <Vendors />
      </Provider>,
    );

    await screen.findByText("Behind each list");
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
