/**
 * Item Comps' state, mounted at `state.dev.itemComps` and read only by
 * `pages/itemComps/dev`. Coming Soon: dev only, with no prod twin.
 */

// Utils
import { createSlice, current, type PayloadAction } from "@reduxjs/toolkit";

// Interfaces
import type {
  AlongPart,
  CartPart,
  CompCard,
  CompList,
  CompMetric,
  CompPair,
  CompSearch,
  CompStore,
  CompStoreSort,
  CompTab,
  CompVendorRow,
  CompView,
  CompWeek,
  ListSearch,
  UpcFile,
} from "../../interfaces/itemComps";

interface DevItemCompsState {
  /** What was searched, kept apart from the search bar, which other pages move. */
  searched: CompSearch | null;
  /** The search card's boxes and file, as last filled in. */
  card: CompCard;
  view: CompView;
  /** The lists, for this session. They outlive a new search. */
  lists: CompList[];
  /** How many lists were ever made, so an id is never used twice. */
  made: number;
  /** The list open in the editor. */
  editing: string | null;
  pair: CompPair;
  metric: CompMetric;
  tab: CompTab;
  /** The store open in the report, as a key of `stores`. Null is the whole group. */
  store: string | null;
  storeSort: CompStoreSort;
  /** The item open in Deals, by code. Null opens the biggest seller. */
  dealItem: string | null;
  /** The item open in Bought with, by code. Null opens the first listed. */
  alongItem: string | null;
  /** Item sales by week ending. */
  weekRows: Record<string, CompWeek>;
  failedWeeks: string[];
  /** Goes up to read the failed weeks again. */
  weekTry: number;
  stores: Record<string, CompStore>;
  names: Record<string, string>;
  /** Each item's sub department by code: the one it sold most in, where stores differ. */
  subs: Record<string, string>;
  /** What each item sold in each sub department. */
  subSales: Record<string, Record<string, number>>;
  /** Every vendor's sales by week ending. */
  vendorWeeks: Record<string, CompVendorRow[]>;
  failedVendorWeeks: string[];
  vendorTry: number;
  /** Leave the warehouse out of the vendor list and its shares. */
  noWarehouse: boolean;
  /** The two lists' codes the carts were counted for. */
  cartCodes: { A: string; B: string };
  /** The carts that held either list, by week ending. */
  cartWeeks: Record<string, CartPart[]>;
  failedCartWeeks: string[];
  /** What else was in them, by week ending, and what it is called. */
  alongWeeks: Record<string, AlongPart[]>;
  failedAlongWeeks: string[];
  alongNames: Record<string, string>;
  cartTry: number;
}

/** What belongs to one pair of lists. */
const emptyCarts = {
  cartCodes: { A: "", B: "" },
  cartWeeks: {},
  failedCartWeeks: [],
  alongWeeks: {},
  failedAlongWeeks: [],
  alongNames: {},
};

/** What belongs to one search, emptied when another starts. */
const emptySales = {
  store: null,
  weekRows: {},
  failedWeeks: [],
  stores: {},
  names: {},
  subs: {},
  subSales: {},
  vendorWeeks: {},
  failedVendorWeeks: [],
  ...emptyCarts,
};

const emptyList = (n: number): CompList => ({ id: `list-${n}`, name: "", searches: [], off: [], offSubs: [], shown: null });

const initialState: DevItemCompsState = {
  searched: null,
  card: { boxes: { A: "", B: "" }, file: null },
  view: "lists",
  lists: [emptyList(1), emptyList(2)],
  made: 2,
  editing: "list-1",
  pair: { A: "list-1", B: "list-2" },
  metric: "sales",
  tab: "summary",
  storeSort: "share",
  dealItem: null,
  alongItem: null,
  weekTry: 0,
  vendorTry: 0,
  cartTry: 0,
  noWarehouse: true,
  ...emptySales,
};

/** "coke zero" as a list's name: "Coke zero". */
const asName = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

const codesIn = (list: CompList) => new Set(list.searches.flatMap((s) => s.items.map((i) => i.code)));

/** Chains can spell one sub department in different cases. */
const hasSub = (subs: string[], sub: string | undefined) => sub !== undefined && subs.some((s) => s.toLowerCase() === sub.toLowerCase());

/** Ticks items in or out of a list. One ticked back in brings its sub department back with it. */
const tick = (list: CompList, codes: string[], on: boolean, subs: Record<string, string>) => {
  const moved = new Set(codes);
  list.off = list.off.filter((c) => !moved.has(c));
  if (!on) list.off.push(...moved);
  else if (list.offSubs.length) {
    const back = [...new Set(codes.flatMap((c) => subs[c] ?? []))];
    list.offSubs = list.offSubs.filter((s) => !hasSub(back, s));
  }
};

const devItemCompsSlice = createSlice({
  name: "devItemComps",
  initialState,
  reducers: {
    /** A search opens on Summary. The lists and the screen stay; the last search's sales go. */
    startComps: (state, action: PayloadAction<CompSearch>) => {
      Object.assign(state, emptySales);
      state.searched = action.payload;
      state.tab = "summary";
      // Another store can file the same items differently. What was unticked stays so.
      for (const list of state.lists) list.offSubs = [];
    },
    setCompBoxes: (state, action: PayloadAction<CompCard["boxes"]>) => {
      state.card.boxes = action.payload;
    },
    setCompFile: (state, action: PayloadAction<UpcFile | null>) => {
      state.card.file = action.payload;
    },
    setCompView: (state, action: PayloadAction<CompView>) => {
      state.view = action.payload;
    },
    /** A new empty list, open in the editor. It takes A or B when one is free. */
    addCompList: (state) => {
      state.made += 1;
      const list = emptyList(state.made);
      state.lists.push(list);
      state.editing = list.id;
      if (!state.pair.A) state.pair.A = list.id;
      else if (!state.pair.B) state.pair.B = list.id;
    },
    renameCompList: (state, action: PayloadAction<{ id: string; name: string }>) => {
      const list = state.lists.find((l) => l.id === action.payload.id);
      if (list) list.name = action.payload.name;
    },
    /** Deletes a list, but never the last one. The next list down opens if it was open. */
    removeCompList: (state, action: PayloadAction<string>) => {
      const at = state.lists.findIndex((l) => l.id === action.payload);
      if (at < 0 || state.lists.length < 2) return;
      state.lists.splice(at, 1);
      if (state.pair.A === action.payload) state.pair.A = null;
      if (state.pair.B === action.payload) state.pair.B = null;
      if (state.editing === action.payload) state.editing = state.lists[Math.min(at, state.lists.length - 1)].id;
    },
    /** A copy of a list, searches and ticks, after it and open, in neither A nor B. */
    copyCompList: (state, action: PayloadAction<{ id: string; name: string }>) => {
      const at = state.lists.findIndex((l) => l.id === action.payload.id);
      if (at < 0) return;
      state.made += 1;
      const copy = { ...structuredClone(current(state.lists[at])), id: `list-${state.made}`, name: action.payload.name };
      state.lists.splice(at + 1, 0, copy);
      state.editing = copy.id;
    },
    /** Every list goes, for two empty ones in A and B, as the page first opens. */
    startOverCompLists: (state) => {
      const lists = [emptyList(state.made + 1), emptyList(state.made + 2)];
      state.made += 2;
      state.lists = lists;
      state.pair = { A: lists[0].id, B: lists[1].id };
      state.editing = lists[0].id;
    },
    /** Takes a list out of A or B without deleting it. */
    clearCompSide: (state, action: PayloadAction<keyof CompPair>) => {
      state.pair[action.payload] = null;
    },
    /** Opens a list in the editor, on every item it holds. */
    editCompList: (state, action: PayloadAction<string>) => {
      state.editing = action.payload;
      const list = state.lists.find((l) => l.id === action.payload);
      if (list) list.shown = null;
    },
    /** Puts a list in A or B. One already in the other slot changes places. */
    setCompSide: (state, action: PayloadAction<{ side: keyof CompPair; id: string }>) => {
      const { side, id } = action.payload;
      const other = side === "A" ? "B" : "A";
      if (state.pair[other] === id) state.pair[other] = state.pair[side];
      state.pair[side] = id;
    },
    swapCompSides: (state) => {
      state.pair = { A: state.pair.B, B: state.pair.A };
    },
    /** A finished search goes in its list, in place of one with the same label. The first one names an unnamed list. UPCs added by hand are ticked, even one unticked before. An item a name finds in a sub department left out is left out. */
    addListSearch: (state, action: PayloadAction<{ id: string; search: ListSearch }>) => {
      const { id, search } = action.payload;
      const list = state.lists.find((l) => l.id === id);
      if (!list) return;
      const had = codesIn(list);
      const at = list.searches.findIndex((s) => s.label === search.label);
      if (at >= 0) list.searches[at] = search;
      else list.searches.push(search);
      list.shown = search.label;
      if (search.kind === "upcs") {
        tick(list, search.items.map((i) => i.code), true, state.subs);
        list.offSubs = [];
      } else {
        const out = search.items.map((i) => i.code).filter((c) => !had.has(c) && hasSub(list.offSubs, state.subs[c]));
        if (out.length) tick(list, out, false, state.subs);
      }
      if (!list.name && search.kind === "name") list.name = asName(search.label);
    },
    /** A search run again where the report now looks. Unlike a new search it keeps the open search and every tick; a new item in a sub department left out stays out. */
    refreshListSearch: (state, action: PayloadAction<{ id: string; search: ListSearch }>) => {
      const { id, search } = action.payload;
      const list = state.lists.find((l) => l.id === id);
      const at = list?.searches.findIndex((s) => s.label === search.label) ?? -1;
      if (!list || at < 0) return;
      const had = codesIn(list);
      list.searches[at] = search;
      const out = search.items.map((i) => i.code).filter((c) => !had.has(c) && hasSub(list.offSubs, state.subs[c]));
      if (out.length) tick(list, out, false, state.subs);
    },
    removeListSearch: (state, action: PayloadAction<{ id: string; label: string }>) => {
      const list = state.lists.find((l) => l.id === action.payload.id);
      if (!list) return;
      list.searches = list.searches.filter((s) => s.label !== action.payload.label);
      if (list.shown === action.payload.label) list.shown = null;
    },
    /** Shows one search's items in the editor, or every item with null. */
    showListSearch: (state, action: PayloadAction<{ id: string; label: string | null }>) => {
      const list = state.lists.find((l) => l.id === action.payload.id);
      if (list) list.shown = action.payload.label;
    },
    /** Ticks items in or out of a list, in every search that found them. */
    tickListItems: (state, action: PayloadAction<{ id: string; codes: string[]; on: boolean }>) => {
      const { id, codes, on } = action.payload;
      const list = state.lists.find((l) => l.id === id);
      if (list) tick(list, codes, on, state.subs);
    },
    /** Ticks a whole sub department in or out of a list. */
    tickListSub: (state, action: PayloadAction<{ id: string; sub: string; on: boolean }>) => {
      const { id, sub, on } = action.payload;
      const list = state.lists.find((l) => l.id === id);
      if (!list) return;
      tick(list, [...codesIn(list)].filter((c) => hasSub([sub], state.subs[c])), on, state.subs);
      if (!on && !hasSub(list.offSubs, sub)) list.offSubs.push(sub);
    },
    clearCompList: (state, action: PayloadAction<string>) => {
      const list = state.lists.find((l) => l.id === action.payload);
      if (list) Object.assign(list, { searches: [], off: [], offSubs: [], shown: null });
    },
    setCompMetric: (state, action: PayloadAction<CompMetric>) => {
      state.metric = action.payload;
    },
    setCompTab: (state, action: PayloadAction<CompTab>) => {
      state.tab = action.payload;
    },
    setCompStore: (state, action: PayloadAction<string | null>) => {
      state.store = action.payload;
    },
    setCompStoreSort: (state, action: PayloadAction<CompStoreSort>) => {
      state.storeSort = action.payload;
    },
    setCompDealItem: (state, action: PayloadAction<string>) => {
      state.dealItem = action.payload;
    },
    setCompAlongItem: (state, action: PayloadAction<string>) => {
      state.alongItem = action.payload;
    },
    /** A week's sales for some codes, added to any already held for it. An item it puts in a sub department a list left out is left out too. */
    addCompWeek: (
      state,
      action: PayloadAction<{
        end: string;
        week: CompWeek;
        stores: Record<string, CompStore>;
        names: Record<string, string>;
        subs: Record<string, Record<string, number>>;
      }>,
    ) => {
      const { end, week, stores, names, subs } = action.payload;
      const held = state.weekRows[end];
      state.weekRows[end] = held ? { codes: [...held.codes, ...week.codes], rows: [...held.rows, ...week.rows] } : week;
      state.failedWeeks = state.failedWeeks.filter((w) => w !== end);
      Object.assign(state.stores, stores);
      Object.assign(state.names, names);

      const moved = Object.entries(subs).flatMap(([code, sales]) => {
        const sums = (state.subSales[code] ??= {});
        for (const [sub, sold] of Object.entries(sales)) sums[sub] = (sums[sub] ?? 0) + sold;
        const [most] = Object.keys(sums).sort((a, b) => sums[b] - sums[a]);
        if (state.subs[code] === most) return [];
        state.subs[code] = most;
        return [code];
      });
      for (const list of state.lists) {
        if (!list.offSubs.length) continue;
        const held = codesIn(list);
        const out = moved.filter((c) => held.has(c) && hasSub(list.offSubs, state.subs[c]));
        if (out.length) tick(list, out, false, state.subs);
      }
    },
    failCompWeek: (state, action: PayloadAction<string>) => {
      if (!state.failedWeeks.includes(action.payload)) state.failedWeeks.push(action.payload);
    },
    /** A load is starting: whatever failed before is being asked for again. */
    startCompWeeks: (state) => {
      if (state.failedWeeks.length) state.failedWeeks = [];
    },
    retryCompWeeks: (state) => {
      state.weekTry += 1;
    },
    addVendorWeek: (state, action: PayloadAction<{ end: string; rows: CompVendorRow[] }>) => {
      state.vendorWeeks[action.payload.end] = action.payload.rows;
    },
    failVendorWeek: (state, action: PayloadAction<string>) => {
      if (!state.failedVendorWeeks.includes(action.payload)) state.failedVendorWeeks.push(action.payload);
    },
    startVendorWeeks: (state) => {
      if (state.failedVendorWeeks.length) state.failedVendorWeeks = [];
    },
    retryVendorWeeks: (state) => {
      state.vendorTry += 1;
    },
    setNoWarehouse: (state, action: PayloadAction<boolean>) => {
      state.noWarehouse = action.payload;
    },
    /** The lists showing now. Swapped ones keep their carts, turned round; different ones start over. */
    matchCarts: (state, action: PayloadAction<{ A: string; B: string }>) => {
      const { A, B } = action.payload;
      const held = state.cartCodes;
      if (held.A === A && held.B === B) return;
      if (held.A === B && held.B === A) {
        for (const p of Object.values(state.cartWeeks).flat()) [p.A, p.B] = [p.B, p.A];
        for (const p of Object.values(state.alongWeeks).flat()) [p.A, p.B] = [p.B, p.A];
      } else Object.assign(state, emptyCarts);
      state.cartCodes = { A, B };
    },
    /** These weeks are being asked for, again if they failed before. */
    startCartWeeks: (state, action: PayloadAction<string[]>) => {
      state.failedCartWeeks = state.failedCartWeeks.filter((w) => !action.payload.includes(w));
    },
    addCartWeek: (state, action: PayloadAction<{ end: string; parts: CartPart[] }>) => {
      state.cartWeeks[action.payload.end] = action.payload.parts;
    },
    failCartWeek: (state, action: PayloadAction<string>) => {
      if (!state.failedCartWeeks.includes(action.payload)) state.failedCartWeeks.push(action.payload);
    },
    startAlongWeeks: (state) => {
      if (state.failedAlongWeeks.length) state.failedAlongWeeks = [];
    },
    addAlongWeek: (state, action: PayloadAction<{ end: string; parts: AlongPart[]; names: Record<string, string> }>) => {
      state.alongWeeks[action.payload.end] = action.payload.parts;
      Object.assign(state.alongNames, action.payload.names);
    },
    failAlongWeek: (state, action: PayloadAction<string>) => {
      if (!state.failedAlongWeeks.includes(action.payload)) state.failedAlongWeeks.push(action.payload);
    },
    retryCarts: (state) => {
      state.cartTry += 1;
    },
  },
});

export const {
  startComps,
  setCompBoxes,
  setCompFile,
  setCompView,
  addCompList,
  renameCompList,
  removeCompList,
  copyCompList,
  startOverCompLists,
  clearCompSide,
  editCompList,
  setCompSide,
  swapCompSides,
  addListSearch,
  refreshListSearch,
  removeListSearch,
  showListSearch,
  tickListItems,
  tickListSub,
  clearCompList,
  setCompMetric,
  setCompTab,
  setCompStore,
  setCompStoreSort,
  setCompDealItem,
  setCompAlongItem,
  addCompWeek,
  failCompWeek,
  startCompWeeks,
  retryCompWeeks,
  addVendorWeek,
  failVendorWeek,
  startVendorWeeks,
  retryVendorWeeks,
  setNoWarehouse,
  matchCarts,
  startCartWeeks,
  addCartWeek,
  failCartWeek,
  startAlongWeeks,
  addAlongWeek,
  failAlongWeek,
  retryCarts,
} = devItemCompsSlice.actions;
export default devItemCompsSlice.reducer;
