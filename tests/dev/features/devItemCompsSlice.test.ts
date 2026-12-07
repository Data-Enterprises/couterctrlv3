import { describe, expect, it } from "vitest";
import reducer, { setCompWeeks, startComps } from "@/features/dev/devItemCompsSlice";
import { resetAppSlice } from "@/features/appSlice";
import { setupStore } from "@/store";

const fresh = () => reducer(undefined, { type: "@@init" });
const search = { group: true, id: 886, name: "Marketing", weekEnding: "2026-12-05" };

describe("the Item Comps slice", () => {
  it("starts unsearched, on 4 weeks", () => {
    expect(fresh().searched).toBeNull();
    expect(fresh().weeks).toBe(4);
  });

  it("keeps its own copy of what was searched, and the weeks across a new search", () => {
    let s = reducer(fresh(), setCompWeeks(6));
    s = reducer(s, startComps(search));
    expect(s.searched).toEqual(search);
    expect(s.weeks).toBe(6);
  });

  it("empties on sign-out", () => {
    const store = setupStore();
    store.dispatch(startComps(search));
    store.dispatch(resetAppSlice());
    expect(store.getState().dev.itemComps).toEqual(fresh());
  });
});
