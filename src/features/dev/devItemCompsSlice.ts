/**
 * Item Comps' state, mounted at `state.dev.itemComps` and read only by
 * `pages/itemComps/dev`. Coming Soon: dev only, with no prod twin.
 */

// Utils
import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

// Interfaces
import type {
  CartPart,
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
  ReceiptBatch,
  ReceiptRun,
} from "../../interfaces/itemComps";

interface DevItemCompsState {
  /** What was searched, kept apart from the search bar, which other pages move. */
  searched: CompSearch | null;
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
  /** How many stores the search covers, sold or not. */
  storeCount: number;
  /** Every vendor's sales by week ending, read when Vendors is first opened. */
  vendorWeeks: Record<string, CompVendorRow[]>;
  failedVendorWeeks: string[];
  vendorTry: number;
  /** Leave the warehouse out of the vendor list and its shares. */
  noWarehouse: boolean;
  /** The vendors ticked to add together. */
  vendorPicks: string[];
  receiptRun: ReceiptRun;
  /** The two lists' codes the receipts were read for. */
  receiptCodes: { A: string; B: string };
  /** The receipts to read, by week ending. */
  receiptPlan: Record<string, ReceiptBatch[]>;
  /** The receipts read, added up, by batch. The lines themselves aren't kept. */
  receiptParts: Record<string, CartPart[]>;
  /** Batches that didn't load, and weeks whose receipts couldn't be found. */
  failedReceipts: string[];
  receiptTry: number;
  receiptNames: Record<string, string>;
}

/** What belongs to one pair of lists. */
const emptyReceipts = {
  receiptRun: "idle" as ReceiptRun,
  receiptCodes: { A: "", B: "" },
  receiptPlan: {},
  receiptParts: {},
  failedReceipts: [],
  receiptNames: {},
};

/** What belongs to one search, emptied when another starts. */
const emptySales = {
  store: null,
  weekRows: {},
  failedWeeks: [],
  stores: {},
  names: {},
  storeCount: 0,
  vendorWeeks: {},
  failedVendorWeeks: [],
  vendorPicks: [],
  ...emptyReceipts,
};

const emptyList = (n: number): CompList => ({ id: `list-${n}`, name: "", searches: [], off: [], shown: null });

const initialState: DevItemCompsState = {
  searched: null,
  view: "lists",
  lists: [emptyList(1), emptyList(2)],
  made: 2,
  editing: "list-1",
  pair: { A: "list-1", B: "list-2" },
  metric: "sales",
  tab: "movement",
  storeSort: "share",
  dealItem: null,
  alongItem: null,
  weekTry: 0,
  vendorTry: 0,
  receiptTry: 0,
  noWarehouse: true,
  ...emptySales,
};

/** "coke zero" as a list's name: "Coke zero". */
const asName = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

const devItemCompsSlice = createSlice({
  name: "devItemComps",
  initialState,
  reducers: {
    /** A search: the lists, the screen and the tab stay; the last search's sales go. */
    startComps: (state, action: PayloadAction<CompSearch>) => {
      Object.assign(state, emptySales);
      state.searched = action.payload;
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
    removeCompList: (state, action: PayloadAction<string>) => {
      state.lists = state.lists.filter((l) => l.id !== action.payload);
      if (state.pair.A === action.payload) state.pair.A = null;
      if (state.pair.B === action.payload) state.pair.B = null;
      if (state.editing === action.payload) state.editing = state.lists[0]?.id ?? null;
    },
    editCompList: (state, action: PayloadAction<string>) => {
      state.editing = action.payload;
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
    /** A finished search goes in its list, in place of one with the same label. The first one names an unnamed list. */
    addListSearch: (state, action: PayloadAction<{ id: string; search: ListSearch }>) => {
      const { id, search } = action.payload;
      const list = state.lists.find((l) => l.id === id);
      if (!list) return;
      const at = list.searches.findIndex((s) => s.label === search.label);
      if (at >= 0) list.searches[at] = search;
      else list.searches.push(search);
      list.shown = search.label;
      if (!list.name && search.kind === "name") list.name = asName(search.label);
    },
    removeListSearch: (state, action: PayloadAction<{ id: string; label: string }>) => {
      const list = state.lists.find((l) => l.id === action.payload.id);
      if (!list) return;
      list.searches = list.searches.filter((s) => s.label !== action.payload.label);
      if (list.shown === action.payload.label) list.shown = list.searches[0]?.label ?? null;
    },
    showListSearch: (state, action: PayloadAction<{ id: string; label: string }>) => {
      const list = state.lists.find((l) => l.id === action.payload.id);
      if (list) list.shown = action.payload.label;
    },
    /** Ticks items in or out of a list, in every search that found them. */
    tickListItems: (state, action: PayloadAction<{ id: string; codes: string[]; on: boolean }>) => {
      const { id, codes, on } = action.payload;
      const list = state.lists.find((l) => l.id === id);
      if (!list) return;
      const moved = new Set(codes);
      list.off = list.off.filter((c) => !moved.has(c));
      if (!on) list.off.push(...moved);
    },
    clearCompList: (state, action: PayloadAction<string>) => {
      const list = state.lists.find((l) => l.id === action.payload);
      if (list) Object.assign(list, { searches: [], off: [], shown: null });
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
    /** A week's sales for some codes, added to any already held for it. */
    addCompWeek: (
      state,
      action: PayloadAction<{
        end: string;
        week: CompWeek;
        stores: Record<string, CompStore>;
        names: Record<string, string>;
        storeCount: number;
      }>,
    ) => {
      const { end, week, stores, names, storeCount } = action.payload;
      const held = state.weekRows[end];
      state.weekRows[end] = held ? { codes: [...held.codes, ...week.codes], rows: [...held.rows, ...week.rows] } : week;
      state.failedWeeks = state.failedWeeks.filter((w) => w !== end);
      Object.assign(state.stores, stores);
      Object.assign(state.names, names);
      state.storeCount = storeCount;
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
    toggleVendorPick: (state, action: PayloadAction<string>) => {
      const at = state.vendorPicks.indexOf(action.payload);
      if (at < 0) state.vendorPicks.push(action.payload);
      else state.vendorPicks.splice(at, 1);
    },
    clearVendorPicks: (state) => {
      state.vendorPicks = [];
    },
    /** The lists showing now. Swapped ones keep their receipts, turned round; different ones start over. */
    matchReceipts: (state, action: PayloadAction<{ A: string; B: string }>) => {
      const { A, B } = action.payload;
      const held = state.receiptCodes;
      if (held.A === A && held.B === B) return;
      if (held.A === B && held.B === A)
        for (const parts of Object.values(state.receiptParts)) for (const p of parts) [p.A, p.B] = [p.B, p.A];
      else Object.assign(state, emptyReceipts);
      state.receiptCodes = { A, B };
    },
    setReceiptRun: (state, action: PayloadAction<ReceiptRun>) => {
      state.receiptRun = action.payload;
    },
    planReceipts: (state, action: PayloadAction<{ end: string; batches: ReceiptBatch[] }>) => {
      state.receiptPlan[action.payload.end] = action.payload.batches;
    },
    addReceipts: (state, action: PayloadAction<{ key: string; parts: CartPart[]; names: Record<string, string> }>) => {
      state.receiptParts[action.payload.key] = action.payload.parts;
      Object.assign(state.receiptNames, action.payload.names);
    },
    failReceipts: (state, action: PayloadAction<string>) => {
      if (!state.failedReceipts.includes(action.payload)) state.failedReceipts.push(action.payload);
    },
    retryReceipts: (state) => {
      state.failedReceipts = [];
      state.receiptTry += 1;
      state.receiptRun = "on";
    },
  },
});

export const {
  startComps,
  setCompView,
  addCompList,
  renameCompList,
  removeCompList,
  editCompList,
  setCompSide,
  swapCompSides,
  addListSearch,
  removeListSearch,
  showListSearch,
  tickListItems,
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
  toggleVendorPick,
  clearVendorPicks,
  matchReceipts,
  setReceiptRun,
  planReceipts,
  addReceipts,
  failReceipts,
  retryReceipts,
} = devItemCompsSlice.actions;
export default devItemCompsSlice.reducer;
