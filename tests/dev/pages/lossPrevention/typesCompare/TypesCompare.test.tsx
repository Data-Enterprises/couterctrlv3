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
import { splitShare, topCashierOf, typeCompareRows, typeFindings, typePiles } from "@/pages/lossPrevention/dev/typesCompare/utils";
import type { CashierDetails } from "@/interfaces";
import type { ExceptionLine } from "@/api/exceptionLines";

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

  it("heads with the two stores' drift, the piles and the types only one store had", () => {
    render(
      <Provider store={opened()}>
        <TypesCompare />
      </Provider>,
    );
    expect(screen.getByText(/on its usual, against 117 Riverside/)).toBeTruthy();
    expect(screen.getByText("vs 117 Riverside")).toBeTruthy();
    expect(screen.getByText("1 up more here")).toBeTruthy();
    expect(screen.getByText("1 up more at 117 Riverside")).toBeTruthy();
    expect(screen.getByText("1 only at one store")).toBeTruthy();
    // Refunds lead: the type the open store drifted furthest on against the counterpart.
    expect(screen.getAllByText("Refunded").length).toBeGreaterThan(0);
    expect(screen.getByText("+345.00 pts")).toBeTruthy();
    // A type only one store had reads as a grey pill, under its two weeks.
    expect(screen.getByText("Only here")).toBeTruthy();
    expect(screen.getByText("$50 vs none")).toBeTruthy();
    expect((screen.getByText(/Investigate Refunded/) as HTMLButtonElement).disabled).toBe(true);
    // The picked type as a scorecard: its findings in the strip, this week, this week against its baseline, the split bars.
    expect(screen.getByText("Refunded is up 350% here.")).toBeTruthy();
    expect(screen.getByText("$900")).toBeTruthy();
    expect(screen.getByText("vs baseline")).toBeTruthy();
    const baselines = screen.getAllByText((_, el) => el?.tagName === "SPAN" && /^\$\d+ vs \$200$/.test(el.textContent ?? ""));
    expect([...new Set(baselines.map((el) => el.textContent))]).toEqual(["$900 vs $200", "$210 vs $200"]);
    // What each store's drift is worth over its usual, in the list and the headline.
    expect(screen.getByText("+$700 over usual")).toBeTruthy();
    expect(screen.getByText("(+$850 over)")).toBeTruthy();
    expect(screen.getByText("(+$210 over)")).toBeTruthy();
    expect(screen.getByText("Top cashier")).toBeTruthy();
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
    expect(screen.getByText(/Investigate Voided/)).toBeTruthy();
    fireEvent.click(screen.getByTitle("Back to all stores"));
    expect(store.getState().dev.lossPrevention.counterpart).toBeNull();
  });
});

describe("the type comparison", () => {
  it("lines up each type, gap first, the one-store types last", () => {
    const rows = typeCompareRows(WEEK, USUAL, "104|104", "117|117", "all", "amount", 5, NO_SALES, NO_SALES);
    expect(rows.map((r) => [r.type, r.gap, r.only])).toEqual([
      ["Refunded", 345, null],
      ["Voided", -50, null],
      ["Backup", null, "here"],
    ]);
    expect(typePiles(rows)).toEqual({ here: 1, theirs: 1, only: 1 });
  });

  it("names who rang most of a type, by its dollars", () => {
    const line = (cashier: string, n: number, amount: number) =>
      ({ sale_type: "Refunded", cashier_number: n, cashier_name: cashier, total_sales: amount, sale_id: `${n}${amount}` }) as ExceptionLine;
    expect(topCashierOf([line("Dana R.", 12, -70), line("Marcus T.", 7, -30)], "Refunded")).toEqual({ label: "Dana R.", share: 0.7 });
    expect(topCashierOf([], "Refunded")).toBeNull();
  });

  it("states the picked type's finding as bullets, with the rate when both stores have sales", () => {
    const [refunds] = typeCompareRows(WEEK, USUAL, "104|104", "117|117", "all", "amount", 5, NO_SALES, NO_SALES);
    expect(typeFindings(refunds, "117 Riverside")).toEqual(["Refunded is up 350% here.", "Up 5% at 117 Riverside."]);
    const withRates = { ...refunds, here: { ...refunds.here, rate: 3.59 }, theirs: { ...refunds.theirs, rate: 1.15 } };
    expect(typeFindings(withRates, "117 Riverside")[2]).toBe("Runs at 3.1× 117 Riverside's share of sales.");
  });

  it("splits each bar by the open store's share of the pair, even when neither has any, never too thin to read", () => {
    expect(splitShare(225, 199)).toBeCloseTo(225 / 424);
    expect(splitShare(null, null)).toBe(0.5);
    // 3.59% against 1.15% is a 76 / 24 split; 99 against 1 still leaves room for the 1.
    expect(splitShare(3.59, 1.15)).toBeCloseTo(0.757, 2);
    expect(splitShare(99, 1)).toBe(0.85);
  });
});
