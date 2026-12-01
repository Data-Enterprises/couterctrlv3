import { describe, expect, it } from "vitest";
import reducer, {
  LP_TX_FILTERS_DEFAULT,
  resetStorePicks,
  setMetric,
  setPickedCashier,
  setPickedDay,
  setSlide,
  setStoreLines,
  setStoreTab,
  setThreshold,
  setTxFilters,
  setTypeFilter,
  setTypeTotals,
  setGroupDays,
} from "@/features/dev/devLossPreventionSlice";
import { setupStore } from "@/store";
import { resetAppSlice } from "@/features/appSlice";

const fresh = () => reducer(undefined, { type: "init" });

describe("Loss Prevention's page state", () => {
  it("starts on every exception type, dollars, a 5% threshold and the store's Summary", () => {
    const s = fresh();
    expect(s.typeFilter).toBe("all");
    expect(s.metric).toBe("amount");
    expect(s.threshold).toBe(5);
    expect(s.storeTab).toBe("summary");
    expect(s.slideBySubject).toEqual({ cashier: "types", lane: "types", hour: "types" });
    expect(s.txFilters).toEqual(LP_TX_FILTERS_DEFAULT);
    // The Transactions tab opens on flagged transactions only.
    expect(s.txFilters.flaggedOnly).toBe(true);
  });

  it("keeps each subject's carousel slide on its own", () => {
    const s = reducer(fresh(), setSlide({ subject: "lane", slide: "items" }));
    expect(s.slideBySubject).toEqual({ cashier: "types", lane: "items", hour: "types" });
  });

  it("adds to the Transactions filters rather than replacing them", () => {
    let s = reducer(fresh(), setTxFilters({ cashier: "12" }));
    s = reducer(s, setTxFilters({ flaggedOnly: false }));
    expect(s.txFilters).toEqual({ type: "all", cashier: "12", lane: null, flaggedOnly: false });
  });

  it("opens a different store fresh: Summary, the whole week, nothing picked, the Transactions filters as they open", () => {
    let s = reducer(fresh(), setStoreTab("cashiers"));
    s = reducer(s, setPickedDay("2026-11-28"));
    s = reducer(s, setPickedCashier("12"));
    s = reducer(s, setTxFilters({ lane: "4" }));
    s = reducer(s, setTypeFilter("Refunded"));
    s = reducer(s, resetStorePicks());
    expect(s.storeTab).toBe("summary");
    expect(s.pickedDay).toBeNull();
    expect(s.pickedCashier).toBeNull();
    expect(s.txFilters).toEqual(LP_TX_FILTERS_DEFAULT);
    // The type picker and threshold belong to the page, not the store.
    expect(s.typeFilter).toBe("Refunded");
  });

  it("is cleared on sign-out", () => {
    const store = setupStore();
    store.dispatch(setTypeFilter("Voided"));
    store.dispatch(setMetric("count"));
    store.dispatch(setThreshold(12));
    store.dispatch(setSlide({ subject: "cashier", slide: "hour" }));
    store.dispatch(setStoreLines({ key: "104|104|2026-11-23", week: [], usual: [] }));
    store.dispatch(setTxFilters({ cashier: "12" }));
    store.dispatch(setTypeTotals({ key: "0|104|2026-11-23", week: [], usual: [] }));
    store.dispatch(setGroupDays({ key: "0|104|2026-11-23", byDay: {} }));
    store.dispatch(resetAppSlice());
    const s = store.getState().dev.lossPrevention;
    expect(s.typeFilter).toBe("all");
    expect(s.metric).toBe("amount");
    expect(s.threshold).toBe(5);
    expect(s.slideBySubject.cashier).toBe("types");
    expect(s.storeLines).toBeNull();
    expect(s.txFilters).toEqual(LP_TX_FILTERS_DEFAULT);
    expect(s.typeTotals).toBeNull();
    expect(s.groupDays).toBeNull();
  });
});
