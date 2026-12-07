/**
 * Item Comps' state, mounted at `state.dev.itemComps` and read only by
 * `pages/itemComps/dev`. Coming Soon: dev only, with no prod twin.
 */

// Utils
import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

// Interfaces
import type {
  CompList,
  CompPair,
  CompSearch,
  CompView,
  CompWeeks,
  ListSearch,
} from "../../interfaces/itemComps";

interface DevItemCompsState {
  /** What was searched, kept apart from the search bar, which other pages move. */
  searched: CompSearch | null;
  view: CompView;
  weeks: CompWeeks;
  /** The lists, for this session. They outlive a new search. */
  lists: CompList[];
  /** How many lists were ever made, so an id is never used twice. */
  made: number;
  /** The list open in the editor. */
  editing: string | null;
  pair: CompPair;
}

const emptyList = (n: number): CompList => ({ id: `list-${n}`, name: "", searches: [], off: [], shown: null });

const initialState: DevItemCompsState = {
  searched: null,
  view: "lists",
  weeks: 4,
  lists: [emptyList(1), emptyList(2)],
  made: 2,
  editing: "list-1",
  pair: { A: "list-1", B: "list-2" },
};

/** "coke zero" as a list's name: "Coke zero". */
const asName = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

const devItemCompsSlice = createSlice({
  name: "devItemComps",
  initialState,
  reducers: {
    /** A search: the page moves to the new store or group and date, at its lists. */
    startComps: (state, action: PayloadAction<CompSearch>) => {
      state.searched = action.payload;
      state.view = "lists";
    },
    setCompView: (state, action: PayloadAction<CompView>) => {
      state.view = action.payload;
    },
    setCompWeeks: (state, action: PayloadAction<CompWeeks>) => {
      state.weeks = action.payload;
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
  },
});

export const {
  startComps,
  setCompView,
  setCompWeeks,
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
} = devItemCompsSlice.actions;
export default devItemCompsSlice.reducer;
