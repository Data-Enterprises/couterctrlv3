import { describe, expect, it } from "vitest";
import reducer, {
  addCompList,
  addListSearch,
  removeCompList,
  setCompSide,
  setCompWeeks,
  startComps,
} from "@/features/dev/devItemCompsSlice";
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

describe("the lists", () => {
  const found = (label: string) => ({ label, kind: "name" as const, scope: "", missing: [], items: [] });

  it("starts with two empty lists, already A and B", () => {
    expect(fresh().lists.map((l) => l.id)).toEqual(["list-1", "list-2"]);
    expect(fresh().pair).toEqual({ A: "list-1", B: "list-2" });
  });

  it("trades places when B's list is put in A", () => {
    const s = reducer(fresh(), setCompSide({ side: "A", id: "list-2" }));
    expect(s.pair).toEqual({ A: "list-2", B: "list-1" });
  });

  it("frees a deleted list's side, gives it to the next new list, and never reuses an id", () => {
    let s = reducer(fresh(), removeCompList("list-2"));
    expect(s.pair.B).toBeNull();
    s = reducer(s, addCompList());
    expect(s.pair.B).toBe("list-3");
    expect(s.editing).toBe("list-3");
  });

  it("replaces a search run again rather than adding a second", () => {
    let s = reducer(fresh(), addListSearch({ id: "list-1", search: found("coke") }));
    s = reducer(s, addListSearch({ id: "list-1", search: { ...found("coke"), scope: "new" } }));
    expect(s.lists[0].searches).toHaveLength(1);
    expect(s.lists[0].searches[0].scope).toBe("new");
  });

  it("drops a late answer for a list that was deleted", () => {
    const s = reducer(fresh(), removeCompList("list-1"));
    expect(reducer(s, addListSearch({ id: "list-1", search: found("coke") }))).toEqual(s);
  });

  it("keeps the lists when another store or group is searched", () => {
    let s = reducer(fresh(), addListSearch({ id: "list-1", search: found("coke") }));
    s = reducer(s, startComps({ ...search, id: 12 }));
    expect(s.lists[0].name).toBe("Coke");
    expect(s.searched?.id).toBe(12);
  });
});
