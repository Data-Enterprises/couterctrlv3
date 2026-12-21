import { describe, expect, it } from "vitest";
import reducer, {
  EMPTY_INVESTIGATION_GRID,
  EMPTY_TOP200_VIEW,
  setInvestigation,
  setInvestigationGrid,
  setEvohView,
  setTop200View,
  type InvestigationTarget,
} from "@/features/dev/devSalesLedgerSlice";
import { EMPTY_EVOH_VIEW } from "@/pages/sales/dev/storePanel/evoh/utils/view";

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

describe("the EVOH grid's view", () => {
  it("merges what it is given, and the empty view clears it", () => {
    const s = reducer(start, setEvohView({ depts: ["Grocery"], pick: "neg" }));
    expect(s.evohView).toEqual({ ...EMPTY_EVOH_VIEW, depts: ["Grocery"], pick: "neg" });
    expect(reducer(s, setEvohView(EMPTY_EVOH_VIEW)).evohView).toEqual(EMPTY_EVOH_VIEW);
  });
});

describe("the Top 200 view", () => {
  it("merges what it is given, and the empty view clears it", () => {
    const s = reducer(start, setTop200View({ search: "rc", selectedCode: "A" }));
    expect(s.top200View).toEqual({ ...EMPTY_TOP200_VIEW, search: "rc", selectedCode: "A" });
    expect(reducer(s, setTop200View(EMPTY_TOP200_VIEW)).top200View).toEqual(EMPTY_TOP200_VIEW);
  });
});
