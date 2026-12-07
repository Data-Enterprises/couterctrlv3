import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { Provider } from "react-redux";
import { setupStore } from "@/store";
import { setSearchedScope } from "@/features/dev/devLossPreventionSlice";
import ItemsRail from "@/pages/lossPrevention/dev/signals/items/ItemsRail";
import type { ItemRow } from "@/pages/lossPrevention/dev/interfaces";

/* Show all items exports the items showing, not the ones a search or chip has put away. */

const { download } = vi.hoisted(() => ({ download: vi.fn() }));
vi.mock("@/utils/csvExport", async (real) => ({
  ...(await real<typeof import("@/utils/csvExport")>()),
  downloadCsv: download,
}));

const item = (label: string, type: string): ItemRow => ({ key: label, label, upc: "1", type, qty: 2, usualQty: 1, total: 9, isNew: false });

describe("ItemsRail", () => {
  it("downloads what the search and the chips leave on screen", () => {
    const store = setupStore();
    store.dispatch(setSearchedScope({ singleDate: "11/29/2026", type: "Store", lastStore: 104, lastGroup: 0 }));
    render(
      <Provider store={store}>
        <ItemsRail title="Dana R." items={[item("Milk", "Voided"), item("Paint", "Refunded")]} onClose={vi.fn()} />
      </Provider>,
    );
    fireEvent.click(screen.getByText("Refunded 1"));
    fireEvent.click(screen.getByLabelText("Export items"));
    const [text, name] = download.mock.calls[0];
    expect(text).toContain("Paint,1,Refunded,2,1,9,");
    expect(text).not.toContain("Milk");
    expect(name).toContain("Refunded_2026-11-29_items.csv");
    fireEvent.change(screen.getByPlaceholderText("Search item or UPC…"), { target: { value: "zzz" } });
    expect((screen.getByLabelText("Export items") as HTMLButtonElement).disabled).toBe(true);
  });
});
