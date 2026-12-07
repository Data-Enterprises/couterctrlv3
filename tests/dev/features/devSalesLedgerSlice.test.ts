import { describe, expect, it } from "vitest";
import reducer, {
  EMPTY_INVESTIGATION_GRID,
  EMPTY_TOP200_VIEW,
  NO_POPUP_TW,
  cacheStoreData,
  failPopupTw,
  landPopupTw,
  reQueryLedger,
  restoreStoreData,
  setInvestigation,
  setInvestigationGrid,
  setTop200View,
  startPopupTw,
  type PopupStoreData,
} from "@/features/dev/devSalesLedgerSlice";
import type { InvestigationTarget } from "@/pages/sales/dev/interfaces";
import type { HourlySale, SubSale } from "@/interfaces";

/*
 * The investigation's Items grid lives in the slice so every tab reads the
 * same one, and it starts clean each time an investigation opens or closes.
 */

const target = { storeid: 1, subDept: 5 } as unknown as InvestigationTarget;
const start = reducer(undefined, { type: "init" });

describe("the investigation grid", () => {
  it("merges what it is given and keeps the rest", () => {
    const s = reducer(start, setInvestigationGrid({ page: 3, vendorQ: "Acme" }));
    const t = reducer(s, setInvestigationGrid({ picked: "0001" }));
    expect(t.investigationGrid).toEqual({
      ...EMPTY_INVESTIGATION_GRID,
      page: 3,
      vendorQ: "Acme",
      picked: "0001",
    });
  });

  it("is cleared when an investigation opens, and when it closes", () => {
    const dirty = reducer(
      start,
      setInvestigationGrid({ page: 2, cause: "never-ordered", sort: { col: "mine", dir: "asc" } }),
    );
    const opened = reducer(dirty, setInvestigation(target));
    expect(opened.investigationGrid).toEqual(EMPTY_INVESTIGATION_GRID);
    const again = reducer(opened, setInvestigationGrid({ supplyUpcs: "0001" }));
    expect(reducer(again, setInvestigation(null)).investigationGrid).toEqual(
      EMPTY_INVESTIGATION_GRID,
    );
  });
});

describe("the Top 200 view", () => {
  it("merges what it is given, and the empty view clears it", () => {
    const s = reducer(start, setTop200View({ search: "rc", selectedCode: "A" }));
    expect(s.top200View).toEqual({ ...EMPTY_TOP200_VIEW, search: "rc", selectedCode: "A" });
    expect(reducer(s, setTop200View(EMPTY_TOP200_VIEW)).top200View).toEqual(EMPTY_TOP200_VIEW);
  });
});

describe("this week's subs and hours, landed ahead of the other four reads", () => {
  const subs = [{ store_number: "942" }] as unknown as SubSale[];
  const hours = [{ store_number: "942" }] as unknown as HourlySale[];
  const six = {
    rawSubs: subs,
    rawLWSubs: [],
    rawLYSubs: [],
    rawHourly: hours,
    rawLWHourly: [],
    rawLYHourly: [],
  } as PopupStoreData;

  it("starts with nothing in, and takes each part as it lands", () => {
    const s = reducer(start, startPopupTw("942__942"));
    expect(s.popupTw).toEqual({ key: "942__942", subs: "loading", hourly: "loading" });
    const t = reducer(s, landPopupTw({ key: "942__942", part: "subs", rows: subs }));
    expect(t.rawSubs).toBe(subs);
    expect(t.popupTw).toEqual({ key: "942__942", subs: "ready", hourly: "loading" });
    const u = reducer(t, failPopupTw({ key: "942__942", part: "hourly" }));
    expect(u.popupTw.hourly).toBe("error");
  });

  it("drops a part that lands for a store no longer open", () => {
    const s = reducer(start, startPopupTw("018__018"));
    const t = reducer(s, landPopupTw({ key: "942__942", part: "hourly", rows: hours }));
    expect(t.rawHourly).toEqual([]);
    expect(t.popupTw.hourly).toBe("loading");
    expect(reducer(t, failPopupTw({ key: "942__942", part: "subs" })).popupTw.subs).toBe("loading");
  });

  it("is all in once the six are cached or restored, and cleared by a new search", () => {
    const cached = reducer(start, cacheStoreData({ key: "942__942", data: six }));
    expect(cached.popupTw).toEqual({ key: "942__942", subs: "ready", hourly: "ready" });
    const other = reducer(cached, startPopupTw("018__018"));
    const back = reducer(other, restoreStoreData("942__942"));
    expect(back.popupTw).toEqual({ key: "942__942", subs: "ready", hourly: "ready" });
    expect(reducer(back, reQueryLedger()).popupTw).toEqual(NO_POPUP_TW);
  });
});
