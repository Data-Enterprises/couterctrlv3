import { beforeAll, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { Provider } from "react-redux";
import { setupStore } from "@/store";
import {
  setCounterpart,
  setSaleTypes,
  setSearchedScope,
  setSelectedStoreId,
  setSelectedStoreNumber,
  setTypeTotals,
} from "@/features/dev/devLossPreventionSlice";
import { searchKeyOf } from "@/pages/lossPrevention/dev/hooks/totals";
import TypesCompare from "@/pages/lossPrevention/dev/typesCompare/TypesCompare";
import { typeCompareRows, typeFindings, typeGates, typeHead, typeTone } from "@/pages/lossPrevention/dev/typesCompare/utils";
import type { CashierDetails } from "@/interfaces";

/*
 * Types compare: every exception type, the open store against the counterpart,
 * each against its own usual; the piles, the types only one store had, the
 * picked type side by side, and Back to the single store.
 */

vi.mock("@/utils/exceptionLinesLoad", () => ({ loadWeekExceptions: () => Promise.resolve([]) }));
vi.mock("@/components-dev/PageInfoButton", () => ({ default: () => null }));

const d = (over: Partial<CashierDetails>): CashierDetails => ({
  transaction_count: 1, total_items: 1, amount: -10, qty: 1, avg_item_amount: 0, avg_item_qty: 0, weight: 0,
  sale_type: "Refunded", storeid: 104, store_number: "104", store_name: "104 Oakdale", sale_date: "",
  cashier_count: 1, average_dollars: 0, average_qty: 0, ...over,
});
const s117 = { storeid: 117, store_number: "117", store_name: "117 Riverside" };

// 104: refunds $900 vs a usual $200 (+350%), voids $300 vs $200 (+50%), backups $50 (only here).
// 117: refunds $210 vs $200 (+5%), voids $400 vs $200 (+100%).
const WEEK = [
  d({ amount: -900 }), d({ sale_type: "Voided", amount: -300 }), d({ sale_type: "Backup", amount: -50 }),
  d({ ...s117, amount: -210 }), d({ ...s117, sale_type: "Voided", amount: -400 }),
];
const USUAL = [
  d({ amount: -400 }), d({ sale_type: "Voided", amount: -400 }),
  d({ ...s117, amount: -400 }), d({ ...s117, sale_type: "Voided", amount: -400 }),
];
const NO_SALES = { week: { net: 0, qty: 0 }, usual: { net: 0, qty: 0 } };

const opened = () => {
  const store = setupStore();
  store.dispatch(setSearchedScope({ singleDate: "11/29/2026", type: "Group", lastStore: 0, lastGroup: 3 }));
  store.dispatch(setSaleTypes([{ sale_type: "Refunded" }, { sale_type: "Voided" }, { sale_type: "Backup" }]));
  store.dispatch(setTypeTotals({ key: searchKeyOf({ useGroups: 1, searchValue: 3, lpStart: "2026-11-23" }), week: WEEK, usual: USUAL }));
  store.dispatch(setSelectedStoreId(104));
  store.dispatch(setSelectedStoreNumber("104"));
  store.dispatch(setCounterpart({ storeid: 117, storeNumber: "117", storeName: "117 Riverside" }));
  return store;
};

describe("Loss Prevention's Types compare", () => {
  beforeAll(() => {
    Element.prototype.scrollTo = vi.fn();
  });

  it("heads with the net in exceptions, the piles, and the types only one store rang", () => {
    render(
      <Provider store={opened()}>
        <TypesCompare />
      </Provider>,
    );
    expect(screen.getByText("vs 117 Riverside")).toBeTruthy();
    // $690 ahead on refunds, $100 behind on voids, $50 of backups only here: $640 ahead.
    expect(screen.getByText("$640.00")).toBeTruthy();
    expect(screen.getByText("$690.00 ahead")).toBeTruthy();
    expect(screen.getByText("$100.00 behind")).toBeTruthy();
    expect(screen.getByText(/rung at only one of the two stores/)).toBeTruthy();
    // The list: the gap and each store's drift on its usual.
    expect(screen.getAllByText("+$690.00").length).toBeGreaterThan(0);
    expect(screen.getByText("−$100.00")).toBeTruthy();
    expect(screen.getByText("Up 350% on its usual · 117 up 5%")).toBeTruthy();
    expect(screen.getByText("Only here · not compared")).toBeTruthy();
  });

  it("reports the picked type: its checks beside Investigate, and this week against the counterpart", () => {
    const store = opened();
    render(
      <Provider store={store}>
        <TypesCompare />
      </Provider>,
    );
    expect(screen.getByText("Refunded is up 350% here.")).toBeTruthy();
    expect(screen.getByText("Where it breaks down")).toBeTruthy();
    // Investigate opens the store vs store investigation on the picked type.
    fireEvent.click(screen.getByText("Investigate"));
    expect(store.getState().dev.lossPrevention.investigation).toEqual({ kind: "store", type: "Refunded" });
    expect(screen.getByText("+350% vs +5% at 117")).toBeTruthy();
    expect(screen.getByText("$900.00 vs $210.00")).toBeTruthy();
    expect(screen.getByText("This week against 117 Riverside")).toBeTruthy();
    expect(screen.getByText("Amount")).toBeTruthy();
    expect(screen.getByText("329% more than 117 Riverside")).toBeTruthy();
  });

  it("picks a type for the side-by-side, and Back clears the counterpart", () => {
    const store = opened();
    render(
      <Provider store={store}>
        <TypesCompare />
      </Provider>,
    );
    fireEvent.click(screen.getAllByText("Voided")[0]);
    expect(store.getState().dev.lossPrevention.pickedType).toBe("Voided");
    expect(screen.getAllByText("Voided").length).toBeGreaterThan(1);
    fireEvent.click(screen.getByTitle("Back to all stores"));
    expect(store.getState().dev.lossPrevention.counterpart).toBeNull();
  });
});

describe("the type comparison", () => {
  it("lines up each type, most ahead first, the one-store types last", () => {
    const rows = typeCompareRows(WEEK, USUAL, "104|104", "117|117", "all", "amount", 5, NO_SALES, NO_SALES);
    expect(rows.map((r) => [r.type, r.gap, r.only])).toEqual([
      ["Refunded", 690, null],
      ["Voided", -100, null],
      ["Backup", null, "here"],
    ]);
    expect(typeHead(rows, "amount")).toEqual({ net: 640, ahead: 690, behind: 100, onlyHereWorth: 50, onlyTheirsWorth: 0 });
  });

  it("tones a type by its gap to the counterpart, not its own drift", () => {
    const [refunds, voids, backups] = typeCompareRows(WEEK, USUAL, "104|104", "117|117", "all", "amount", 5, NO_SALES, NO_SALES);
    expect(typeTone(refunds)).toBe("critical");
    // Voids are up 50% on their usual here but $100 under the counterpart: green, as the gap reads.
    expect(typeTone(voids)).toBe("healthy");
    expect(typeTone(backups)).toBe("ungraded");
  });

  it("fails each check where this store is worse", () => {
    const [refunds, voids] = typeCompareRows(WEEK, USUAL, "104|104", "117|117", "all", "amount", 5, NO_SALES, NO_SALES);
    expect(typeGates(refunds, "117").map((g) => g.state)).toEqual(["fail", "fail", "fail"]);
    expect(typeGates(voids, "117").map((g) => [g.value, g.state])).toEqual([
      ["−$100.00", "pass"],
      ["+50% vs +100% at 117", "pass"],
      ["$300.00 vs $400.00", "pass"],
    ]);
  });

  it("states the picked type's finding as bullets, with the rate when both stores have sales", () => {
    const [refunds] = typeCompareRows(WEEK, USUAL, "104|104", "117|117", "all", "amount", 5, NO_SALES, NO_SALES);
    expect(typeFindings(refunds, "117 Riverside")).toEqual(["Refunded is up 350% here.", "Up 5% at 117 Riverside."]);
    const withRates = { ...refunds, here: { ...refunds.here, rate: 3.59 }, theirs: { ...refunds.theirs, rate: 1.15 } };
    expect(typeFindings(withRates, "117 Riverside")[2]).toBe("Runs at 3.1× 117 Riverside's share of sales.");
  });
});
