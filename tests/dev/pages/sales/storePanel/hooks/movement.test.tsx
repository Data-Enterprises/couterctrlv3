import { beforeEach, describe, expect, it, vi } from "vitest";
import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { Provider } from "react-redux";
import { setupStore } from "@/store";
import { setHasSearched, setLedgerSelection, setSearchedDate } from "@/features/dev/devSalesLedgerSlice";
import ItemsTable from "@/pages/sales/dev/storePanel/subDepts/components/ItemsTable";
import Top200Movement from "@/pages/sales/dev/storePanel/top200/item/components/ItemMovement";
import type { GradedItem } from "@/pages/sales/dev/storePanel/subDepts/interfaces";
import type { ItemMovement } from "@/pages/sales/dev/storePanel/interfaces";
import type { StoreSelection } from "@/interfaces";

/*
 * Unit movement where it is drawn: under an item in Sub depts, and as a
 * section of the Top 200's item report.
 */

const read = vi.hoisted(() => vi.fn());
vi.mock("@/pages/sales/dev/storePanel/utils/movement", async (orig) => ({ ...(await orig<object>()), fetchItemMovement: read }));

const came = (received: number, sold: number, deliveries = 1): ItemMovement => ({
  movement: { days: 14, start: "2026-12-04", received, sold, net: received - sold, deliveries },
  weighed: false,
});
const item = (productCode: string, desc: string) =>
  ({ productCode, upc: productCode, desc, tyNet: 10, tyQty: 5, lwNet: 8, lwQty: 4, lyNet: null, lyQty: null, sev: "healthy" }) as unknown as GradedItem;

const openStore = (numbers = ["12"]) => {
  const store = setupStore();
  store.dispatch(setSearchedDate("12/17/2026"));
  store.dispatch(
    setLedgerSelection({ storeId: 12, storeNumber: numbers[0], storeName: "Store 12", storeNumbersForId: numbers, days: [] } as unknown as StoreSelection),
  );
  return store;
};

const List = ({ onMenu = () => {} }: { onMenu?: (upc: string) => void }) => {
  const [open, setOpen] = useState<string | null>(null);
  return (
    <ItemsTable
      items={[item("111", "PEPSI 2 L"), item("222", "COKE 2 L"), item("department", "Soft Drinks")]}
      sort={null}
      onSort={() => {}}
      onItemMenu={(_e, upc) => onMenu(upc)}
      openItem={open}
      onToggleItem={(code) => setOpen((prev) => (prev === code ? null : code))}
    />
  );
};
const draw = (node: React.ReactNode, store = openStore()) => {
  render(<Provider store={store}>{node}</Provider>);
  return store;
};
const row = (name: RegExp) => screen.getByRole("button", { name });

beforeEach(() => {
  read.mockReset();
  read.mockResolvedValue(came(72, 42));
});

describe("an item in Sub depts", () => {
  it("opens under its row, one at a time, and closes on a second click", async () => {
    draw(<List />);
    expect(screen.queryByText("Unit movement (14 days)")).toBeNull();

    await userEvent.click(row(/PEPSI/));
    expect(row(/PEPSI/).getAttribute("aria-expanded")).toBe("true");
    expect(await screen.findByText("+30")).toBeTruthy();
    expect(screen.getByText("Dec 4 – Dec 17")).toBeTruthy();

    await userEvent.click(row(/COKE/));
    expect(row(/PEPSI/).getAttribute("aria-expanded")).toBe("false");
    expect(screen.getAllByText("Unit movement (14 days)")).toHaveLength(1);

    await userEvent.click(row(/COKE/));
    expect(screen.queryByText("Unit movement (14 days)")).toBeNull();
  });

  it("reads an item once, then again after a new search", async () => {
    const store = draw(<List />);
    await userEvent.click(row(/PEPSI/));
    await screen.findByText("+30");
    await userEvent.click(row(/PEPSI/));
    await userEvent.click(row(/PEPSI/));
    expect(screen.getByText("+30")).toBeTruthy();
    expect(read).toHaveBeenCalledTimes(1);

    await act(async () => void store.dispatch(setHasSearched(true)));
    expect(read).toHaveBeenCalledTimes(2);
  });

  it("leaves the department's own sales closed, with its right-click still there", async () => {
    const onMenu = vi.fn();
    draw(<List onMenu={onMenu} />);
    expect(screen.queryByRole("button", { name: /Soft Drinks/ })).toBeNull();
    await userEvent.pointer({ keys: "[MouseRight]", target: screen.getByText("PEPSI 2 L") });
    expect(onMenu).toHaveBeenCalledWith("111");
    expect(read).not.toHaveBeenCalled();
  });

  it("says when the read failed, and tries again when reopened", async () => {
    read.mockRejectedValueOnce(new Error("timeout"));
    draw(<List />);
    await userEvent.click(row(/PEPSI/));
    expect(await screen.findByText("Could not load the last 14 days")).toBeTruthy();
    expect(screen.queryByText("Received")).toBeNull();
    await userEvent.click(row(/PEPSI/));
    await userEvent.click(row(/PEPSI/));
    expect(await screen.findByText("+30")).toBeTruthy();
  });

  it("narrows to the open store only where two share an id", async () => {
    draw(<List />, openStore(["369", "370"]));
    await userEvent.click(row(/PEPSI/));
    expect(read).toHaveBeenLastCalledWith(expect.objectContaining({ storeid: 12, end: "2026-12-17" }), "111", "369");
  });
});

describe("the Top 200 item report's unit movement", () => {
  it("answers for every store under the id, as the tab does", async () => {
    draw(<Top200Movement code="111" />, openStore(["369", "370"]));
    expect(await screen.findByText("+30")).toBeTruthy();
    expect(read).toHaveBeenCalledWith(expect.anything(), "111", null);
  });

  it("shows the picked item's figures, never the last one's", async () => {
    let land: (m: ItemMovement) => void = () => {};
    read.mockReturnValueOnce(new Promise<ItemMovement>((resolve) => (land = resolve)));
    const store = openStore();
    const at = (code: string) => (
      <Provider store={store}>
        <Top200Movement code={code} />
      </Provider>
    );
    const view = render(at("111"));
    read.mockResolvedValue(came(10, 4));
    view.rerender(at("222"));
    expect(await screen.findByText("+6")).toBeTruthy();
    await act(async () => land(came(900, 1)));
    expect(screen.getByText("+6")).toBeTruthy();
  });

  it("shows 0 received with no receiver, and counts down from it", async () => {
    read.mockResolvedValue(came(0, 18, 0));
    draw(<Top200Movement code="111" />);
    expect(await screen.findByText("-18")).toBeTruthy();
    expect(screen.getByText("0")).toBeTruthy();
  });
});
