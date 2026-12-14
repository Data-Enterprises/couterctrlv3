import { describe, expect, it } from "vitest";
import reducer, {
  addAlongWeek,
  addCartWeek,
  failCartWeek,
  matchCarts,
  retryCarts,
  addCompList,
  clearCompSide,
  copyCompList,
  startOverCompLists,
  addCompWeek,
  addListSearch,
  editCompList,
  refreshListSearch,
  removeListSearch,
  showListSearch,
  tickListItems,
  tickListSub,
  removeCompList,
  setCompSide,
  setCompTab,
  setCompBoxes,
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
    store.dispatch(setCompBoxes({ A: "coke", B: "pepsi" }));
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

  it("never deletes the last list, and opens the next one down when the open list goes", () => {
    let s = [addCompList(), editCompList("list-2")].reduce(reducer, fresh());
    s = reducer(s, removeCompList("list-2"));
    expect([s.lists.map((l) => l.id), s.editing]).toEqual([["list-1", "list-3"], "list-3"]);
    s = reducer(reducer(s, removeCompList("list-3")), removeCompList("list-1"));
    expect(s.lists.map((l) => l.id)).toEqual(["list-1"]);
  });

  it("duplicates a list under it, searches and ticks, open and in neither A nor B", () => {
    let s = [addListSearch({ id: "list-1", search: { ...found("coke"), items: [{ code: "1", name: "COKE", units: 1, carts: 1 }] } }), tickListItems({ id: "list-1", codes: ["1"], on: false })].reduce(reducer, fresh());
    s = reducer(s, copyCompList({ id: "list-1", name: "Coke copy" }));
    expect(s.lists.map((l) => [l.id, l.name, l.searches.length, l.off])).toEqual([
      ["list-1", "Coke", 1, ["1"]],
      ["list-3", "Coke copy", 1, ["1"]],
      ["list-2", "", 0, []],
    ]);
    expect([s.editing, s.pair]).toEqual(["list-3", { A: "list-1", B: "list-2" }]);
  });

  it("starts over with two empty lists in A and B, new ids, and takes one out of a side", () => {
    let s = reducer(fresh(), addListSearch({ id: "list-1", search: found("coke") }));
    s = reducer(s, startOverCompLists());
    expect([s.lists.map((l) => [l.id, l.searches.length]), s.pair, s.editing]).toEqual([
      [["list-3", 0], ["list-4", 0]],
      { A: "list-3", B: "list-4" },
      "list-3",
    ]);
    expect(reducer(s, clearCompSide("B")).pair).toEqual({ A: "list-3", B: null });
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

  it("opens a list on every item, and goes back to every item when the shown search is taken out", () => {
    let s = [addListSearch({ id: "list-1", search: found("coke") }), addListSearch({ id: "list-1", search: found("pepsi") })].reduce(reducer, fresh());
    expect(s.lists[0].shown).toBe("pepsi");
    s = reducer(s, editCompList("list-1"));
    expect(s.lists[0].shown).toBeNull();
    s = reducer(s, showListSearch({ id: "list-1", label: "coke" }));
    s = reducer(s, removeListSearch({ id: "list-1", label: "coke" }));
    expect(s.lists[0].shown).toBeNull();
  });

  it("drops a late answer for a list that was deleted", () => {
    const s = reducer(fresh(), removeCompList("list-1"));
    expect(reducer(s, addListSearch({ id: "list-1", search: found("coke") }))).toEqual(s);
  });

  it("swaps in a search run again elsewhere, keeping the open search and every tick", () => {
    const item = (code: string) => ({ code, name: code, units: 1, carts: 1 });
    const coke = { ...found("coke"), items: [item("1"), item("2")] };
    let s = [
      addListSearch({ id: "list-1", search: coke }),
      addListSearch({ id: "list-1", search: { ...found("Pasted UPCs"), kind: "upcs" as const, items: [item("9")] } }),
      showListSearch({ id: "list-1", label: "coke" }),
      tickListItems({ id: "list-1", codes: ["2", "9"], on: false }),
    ].reduce(reducer, fresh());
    s = reducer(s, refreshListSearch({ id: "list-1", search: { ...coke, scope: "store 12", items: [item("2"), item("3")] } }));
    s = reducer(s, refreshListSearch({ id: "list-1", search: { ...found("Pasted UPCs"), kind: "upcs", scope: "store 12", items: [item("9")] } }));
    expect(s.lists[0].searches.map((x) => [x.label, x.scope, x.items.map((i) => i.code)])).toEqual([
      ["coke", "store 12", ["2", "3"]],
      ["Pasted UPCs", "store 12", ["9"]],
    ]);
    expect([s.lists[0].shown, s.lists[0].off]).toEqual(["coke", ["2", "9"]]);
  });

  it("drops a search run again that was taken out meanwhile", () => {
    const s = reducer(fresh(), addListSearch({ id: "list-1", search: found("coke") }));
    expect(reducer(s, refreshListSearch({ id: "list-1", search: found("pepsi") }))).toEqual(s);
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

  it("leaves out what a search run again finds in it", () => {
    const known = reducer(noTobacco(), week("2026-12-05", { zynmint: "Tobacco" }));
    const again = refreshListSearch({ id: "list-1", search: { ...items("coffee", "folgers", "zyn", "zynmint"), scope: "store 12" } });
    expect(off(reducer(known, again))).toEqual(["zyn", "zynmint"]);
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

describe("the baskets", () => {
  const sums = (carts: number) => ({ carts, items: 0, spend: 0, small: 0 });
  const list = (carts: number) => ({ all: sums(carts), deal: sums(0), regular: sums(carts) });
  const held = [
    matchCarts({ A: "1", B: "2" }),
    addCartWeek({ end: "2026-12-05", parts: [{ store: "10|010", A: list(6), B: list(3), both: 1 }] }),
    addAlongWeek({ end: "2026-12-05", parts: [{ store: "10|010", codes: ["9"], A: [4], B: [2] }], names: { "9": "BREAD" } }),
  ].reduce(reducer, reducer(fresh(), startComps(search)));

  it("turns them round when the lists trade places", () => {
    const s = reducer(held, matchCarts({ A: "2", B: "1" }));
    expect(s.cartWeeks["2026-12-05"][0]).toMatchObject({ A: list(3), B: list(6), both: 1 });
    expect(s.alongWeeks["2026-12-05"][0]).toMatchObject({ A: [2], B: [4] });
  });

  it("starts over for other items, and for a new search", () => {
    for (const s of [reducer(held, matchCarts({ A: "1", B: "3" })), reducer(held, startComps(search))])
      expect([s.cartWeeks, s.alongWeeks, s.alongNames]).toEqual([{}, {}, {}]);
  });

  it("keeps the weeks that are in when the rest are asked for again", () => {
    const s = reducer(reducer(held, failCartWeek("2026-11-28")), retryCarts());
    expect(s.cartTry).toBe(held.cartTry + 1);
    expect(Object.keys(s.cartWeeks)).toEqual(["2026-12-05"]);
  });
});
