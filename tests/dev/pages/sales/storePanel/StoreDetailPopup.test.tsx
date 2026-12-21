import { beforeEach, describe, expect, it, vi } from "vitest";
import { act, render, screen } from "@testing-library/react";
import { Provider } from "react-redux";
import { setupStore } from "@/store";
import { setLedgerTab, setSearchedDate } from "@/features/dev/devSalesLedgerSlice";
import type { LedgerTab } from "@/features/dev/devSalesLedgerSlice";
import type { StoreSelection } from "@/interfaces";
import StoreDetailPopup from "@/pages/sales/dev/storePanel/StoreDetailPopup";

/*
 * Each tab waits only for the reads it uses: Sub depts for the three sub
 * department reads, Hourly for the three hourly ones, Stores, Top 200
 * and EVOH for none of them.
 */

interface Wait {
  kind: "subs" | "hours";
  ok: () => void;
}
const net = vi.hoisted(() => ({ waits: [] as Wait[] }));
const read = vi.hoisted(() => (kind: "subs" | "hours") =>
  new Promise((resolve) => {
    net.waits.push({ kind, ok: () => resolve({ data: { error: 0, subs: [] } }) });
  }));
vi.mock("@/components/toasts/hooks/useToast", () => ({ useToast: () => ({ error: vi.fn() }) }));
vi.mock("@/api/sales", async (orig) => ({ ...(await orig<object>()), getHourly: () => read("hours") }));
vi.mock("@/api/salesReads", async (orig) => ({
  ...(await orig<object>()),
  getSubDeptDailySales: () => read("subs"),
}));

// The tabs themselves, as markers: this is about which one is drawn, and when.
const marker = vi.hoisted(() => (name: string) => ({ default: () => name }));
vi.mock("@/pages/sales/dev/storePanel/summary/DailyRecap", () => marker("summary"));
vi.mock("@/pages/sales/dev/storePanel/compare/PopupComparisonList", () => marker("stores"));
vi.mock("@/pages/sales/dev/storePanel/top200/PopupTopItems", () => marker("top 200"));
vi.mock("@/pages/sales/dev/storePanel/evoh/EvohTab", () => marker("evoh"));
vi.mock("@/pages/sales/dev/storePanel/subDepts/PopupSubDeptList", () => marker("sub depts"));
vi.mock("@/pages/sales/dev/storePanel/hourly/PopupHourlyView", () => marker("hourly"));
vi.mock("@/pages/sales/dev/storePanel/components/StorePopupHeader", () => marker("header"));
vi.mock("@/pages/sales/dev/storePanel/components/StoreKpiStrip", () => marker("kpis"));
vi.mock("@/pages/sales/dev/storePanel/components/StorePopupTabs", () => marker("tabs"));
vi.mock("@/pages/sales/dev/components/PopupDaySidebar", () => marker("days"));

const selection = {
  storeId: 7,
  storeNumber: "7",
  storeName: "Store 7",
  storeNumbersForId: ["7"],
  days: [],
} as unknown as StoreSelection;

const open = (tab: LedgerTab) => {
  const store = setupStore();
  store.dispatch(setSearchedDate("11/08/2026"));
  store.dispatch(setLedgerTab(tab));
  render(
    <Provider store={store}>
      <StoreDetailPopup selection={selection} onClose={() => {}} groupRows={[{}, {}] as never} />
    </Provider>,
  );
};
const land = (kind: "subs" | "hours") =>
  act(async () => {
    net.waits.filter((w) => w.kind === kind).forEach((w) => w.ok());
    await new Promise((r) => setTimeout(r, 0));
  });
const busy = () => document.querySelector('[aria-busy="true"]');

beforeEach(async () => {
  await land("subs");
  await land("hours");
  net.waits.length = 0;
});

describe("the store panel's tabs", () => {
  it.each([
    ["comparison", "stores"],
    ["topitems", "top 200"],
    ["dailyrecap", "summary"],
    ["evoh", "evoh"],
  ] as const)("draw %s while the store's reads are out", (tab, shown) => {
    open(tab);
    expect(net.waits).toHaveLength(6);
    expect(screen.getByText(shown)).toBeTruthy();
    expect(busy()).toBeNull();
  });

  it("show Sub depts once its three reads are in, whatever the hours", async () => {
    open("subdept");
    expect(busy()).not.toBeNull();
    await land("hours");
    expect(screen.queryByText("sub depts")).toBeNull();
    await land("subs");
    expect(screen.getByText("sub depts")).toBeTruthy();
    expect(busy()).toBeNull();
  });

  it("show Hourly once its three reads are in, whatever the subs", async () => {
    open("hourly");
    await land("hours");
    expect(screen.getByText("hourly")).toBeTruthy();
    expect(busy()).toBeNull();
  });
});
