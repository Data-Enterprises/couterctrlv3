import { describe, expect, it } from "vitest";
import reducer, {
  addCompList,
  addCompWeek,
  addListSearch,
  tickListItems,
  tickListSub,
  removeCompList,
  setCompSide,
  setCompTab,
  startComps,
} from "@/features/dev/devItemCompsSlice";
import { resetAppSlice } from "@/features/appSlice";
import { setupStore } from "@/store";

const fresh = () => reducer(undefined, { type: "@@init" });
const search = { group: true, id: 886, name: "Marketing", weekEnding: "2026-12-05" };

describe("the Item Comps slice", () => {
  it("starts unsearched", () => {
    expect(fresh().searched).toBeNull();
  });

  it("keeps its own copy of what was searched", () => {
    expect(reducer(fresh(), startComps(search)).searched).toEqual(search);
  });

  it("opens every search on Summary", () => {
    const s = reducer(reducer(fresh(), startComps(search)), setCompTab("deals"));
    expect(reducer(s, startComps(search)).tab).toBe("summary");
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

  it("ticks UPCs added by hand, even one unticked before, but not items a name search finds again", () => {
    const coke = { ...found("coke"), items: [{ code: "1", name: "COKE", units: 1, carts: 1 }] };
    let s = reducer(fresh(), addListSearch({ id: "list-1", search: coke }));
    s = reducer(s, tickListItems({ id: "list-1", codes: ["1"], on: false }));
    s = reducer(s, addListSearch({ id: "list-1", search: coke }));
    expect(s.lists[0].off).toEqual(["1"]);
    s = reducer(s, addListSearch({ id: "list-1", search: { ...coke, label: "Pasted UPCs", kind: "upcs" } }));
    expect(s.lists[0].off).toEqual([]);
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

describe("sub departments", () => {
  const items = (label: string, ...codes: string[]) => ({
    label,
    kind: "name" as const,
    scope: "",
    missing: [],
    items: codes.map((code) => ({ code, name: code, units: 1, carts: 1 })),
  });
  /** A week that sold each item in one sub department, for $10 unless it says. */
  const week = (end: string, subs: Record<string, string>, sales = 10) =>
    addCompWeek({
      end,
      week: { codes: Object.keys(subs), rows: [] },
      stores: {},
      names: {},
      subs: Object.fromEntries(Object.entries(subs).map(([code, sub]) => [code, { [sub]: sales }])),
      storeCount: 1,
    });
  /** Folgers, Zyn and a Zyn whose sales aren't in yet, with Tobacco left out. */
  const noTobacco = () =>
    [
      addListSearch({ id: "list-1", search: items("coffee", "folgers", "zyn", "oldzyn") }),
      week("2026-12-05", { folgers: "Grocery", zyn: "Tobacco" }),
      tickListSub({ id: "list-1", sub: "Tobacco", on: false }),
    ].reduce(reducer, fresh());
  const off = (s: ReturnType<typeof fresh>) => s.lists[0].off;

  it("leaves out every item in one, and puts them back", () => {
    expect(off(noTobacco())).toEqual(["zyn"]);
    expect(off(reducer(noTobacco(), tickListSub({ id: "list-1", sub: "Tobacco", on: true })))).toEqual([]);
  });

  it("leaves out an item that turns up in it later, however it is spelled", () => {
    expect(off(reducer(noTobacco(), week("2026-11-07", { oldzyn: "TOBACCO" })))).toEqual(["zyn", "oldzyn"]);
  });

  it("leaves out what a later name search finds in it, but not UPCs added by hand", () => {
    const known = reducer(noTobacco(), week("2026-12-05", { zynmint: "Tobacco" }));
    expect(off(reducer(known, addListSearch({ id: "list-1", search: items("mint", "zynmint") })))).toEqual(["zyn", "zynmint"]);
    expect(off(reducer(known, addListSearch({ id: "list-1", search: { ...items("Pasted UPCs", "zynmint"), kind: "upcs" } })))).toEqual(["zyn"]);
  });

  it("stops leaving later ones out once an item in it is ticked by hand", () => {
    const s = reducer(noTobacco(), tickListItems({ id: "list-1", codes: ["zyn"], on: true }));
    expect(off(reducer(s, week("2026-11-07", { oldzyn: "Tobacco" })))).toEqual([]);
  });

  it("files an item where it sold most", () => {
    let s = reducer(fresh(), week("2026-12-05", { creamer: "Grocery" }));
    s = reducer(s, week("2026-11-28", { creamer: "Dairy" }, 30));
    expect(s.subs.creamer).toBe("Dairy");
  });

  it("reads them again for another search, and keeps what was unticked", () => {
    const s = reducer(noTobacco(), startComps(search));
    expect([s.subs, s.lists[0].offSubs, off(s)]).toEqual([{}, [], ["zyn"]]);
  });
});
