/**
 * Dev copy of `features/lossPreventionSlice.ts`, mounted at `state.dev.lossPrevention` and read only
 * by `pages/lossPrevention/dev`. Edit this one while changing dev lossPrevention; when dev is
 * promoted, it replaces the prod slice. See src/store/devReducers.ts.
 */

// Utils
import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

// Interfaces
import type { CashierDetails, SaleType } from "../../interfaces";
import type { SEARCH_TYPE } from "../searchSlice";
import type { ExceptionLine } from "../../api/exceptionLines";
import type { Counterpart } from "../../interfaces/compare";

/** What a Loss Prevention result was searched for: the week's end date and the store or group. */
export interface LpSearchScope {
  singleDate: string;
  type: SEARCH_TYPE;
  lastStore: number;
  lastGroup: number;
}

/** Who or what a list in the store panel is about. */
export type LpSubject = "cashier" | "lane" | "hour" | "type";

/** What a figure measures: exception dollars, or units for a type with no dollars (No Sale). */
export type LpMetric = "amount" | "qty";

/** A store panel tab. */
export type LpStoreTab = "summary" | "types" | "compare" | "cashiers" | "lanes" | "hours" | "transactions";

/** The open store's exception lines: this week and the two weeks before, and the store and week they belong to. */
export interface LpStoreLines {
  /** storeid|store_number|week start, so a different store or week reads again. */
  key: string;
  week: ExceptionLine[];
  usual: ExceptionLine[];
}

/** The Transactions tab's filters, kept so another tab can open it filtered. */
export interface LpTxFilters {
  type: string;
  cashier: string | null;
  lane: string | null;
  flaggedOnly: boolean;
}

/** Every store's per-type totals for the searched week and the two weeks before; the type picker filters them without reading again. */
export interface LpTypeTotals {
  /** The search they belong to, so a new search reads again. */
  key: string;
  week: CashierDetails[];
  usual: CashierDetails[];
}

/** Each day's per-store, per-type totals for the search: this week's days and the two weeks before, by yyyy-mm-dd. */
export interface LpGroupDays {
  key: string;
  byDay: Record<string, CashierDetails[]>;
}

/** Every store's sales by day for the search and the two weeks before: net dollars and units sold, for the rates. */
export interface LpStoreSales {
  /** The search they belong to, so a new search reads again. */
  key: string;
  /** By store key (storeid|store_number), then yyyy-mm-dd. */
  byStore: Record<string, Record<string, { net: number; qty: number }>>;
}

/** An open investigation: the open store against the counterpart on one type, or one of the open store's cashiers on the picked type. */
export type LpInvestigation =
  | { kind: "store"; type: string }
  | {
      kind: "cashier";
      type: string;
      cashier: string;
      cashierName: string;
      /** The store investigation it was opened from, which Back returns to. */
      from?: { kind: "store"; type: string };
    };

/** One store's exception lines for the six weeks before its usual weeks, so a cashier's last eight weeks can be shown. */
export interface LpHistoryLines {
  /** storeid|store_number|week start, as the store's lines. */
  key: string;
  lines: ExceptionLine[];
}

/** A paid out: a one-line receipt reading "Paid out", money handed out of the drawer. */
export interface LpPaidOut {
  sale_id: string;
  sale_date: string;
  terminal: number | string;
  cashier_number: number | string | null;
  cashier_name: string | null;
  amount: number;
}

/** The Transactions tab as it opens: every type, cashier and lane, flagged transactions only. */
export const LP_TX_FILTERS_DEFAULT: LpTxFilters = { type: "all", cashier: null, lane: null, flaggedOnly: true };

export interface LossPreventionState {
  saleTypes: SaleType[];
  /** The cashiers/preflight call is in flight. Without this the search card
   *  sat inert while it ran, which read as a dead button. */
  loadingSaleTypes: boolean;
  noSaleTypesFound: boolean;
  /** The search the sale types came from. Every later fetch and label reads
   *  this, not the live picker, which other pages move. */
  searchedScope: LpSearchScope | null;
  /** Read by the shared receipt (components-dev/transactions) as its default exception type; the
   *  rebuilt page passes nothing that needs it, so it stays empty. */
  selectedSaleType: string;
  selectedStoreId: number;
  // storeid alone doesn't identify a location: a few storeids carry two
  // store_numbers (see utils/storeIdentity).
  selectedStoreNumber: string;
  /** The type picker: "all" or one exception type. Every figure on the page follows it. */
  typeFilter: string;
  /** What the grades measure. */
  metric: LpMetric;
  /** The grading threshold in percent over the usual week; null while its box is cleared. */
  threshold: number | null;
  /** The open store tab. */
  storeTab: LpStoreTab;
  /** The day picked on the day cards, shared by the group view and every tab; null for the whole week. */
  pickedDay: string | null;
  /** The picked row on the Types, Cashiers, Lanes and Hours tabs, by key. */
  pickedCashier: string | null;
  pickedLane: string | null;
  pickedHour: string | null;
  pickedType: string | null;
  /** Each subject's open carousel slide, kept when the detail remounts. */
  slideBySubject: Record<LpSubject, string>;
  storeLines: LpStoreLines | null;
  loadingStoreLines: boolean;
  storeLinesError: string | null;
  txFilters: LpTxFilters;
  typeTotals: LpTypeTotals | null;
  loadingTypeTotals: boolean;
  groupDays: LpGroupDays | null;
  loadingGroupDays: boolean;
  /** The store the open one is compared with; null is the single-store view. */
  counterpart: Counterpart | null;
  storeSales: LpStoreSales | null;
  loadingStoreSales: boolean;
  /** The counterpart's exception lines, this week and the two before. */
  counterpartLines: LpStoreLines | null;
  loadingCounterpartLines: boolean;
  counterpartLinesError: string | null;
  /** The open investigation; null shows the page. */
  investigation: LpInvestigation | null;
  historyLines: LpHistoryLines | null;
  loadingHistory: boolean;
  historyError: string | null;
  /** Each store's week of paid outs, by storeid|store_number|week start. */
  paidOuts: Record<string, LpPaidOut[]>;
}

const initialState: LossPreventionState = {
  saleTypes: [],
  loadingSaleTypes: false,
  noSaleTypesFound: false,
  searchedScope: null,
  selectedSaleType: "",
  selectedStoreId: 0,
  selectedStoreNumber: "",
  typeFilter: "all",
  metric: "amount",
  threshold: 5,
  storeTab: "summary",
  pickedDay: null,
  pickedCashier: null,
  pickedLane: null,
  pickedHour: null,
  pickedType: null,
  slideBySubject: { cashier: "types", lane: "types", hour: "types", type: "day" },
  storeLines: null,
  loadingStoreLines: false,
  storeLinesError: null,
  txFilters: LP_TX_FILTERS_DEFAULT,
  typeTotals: null,
  loadingTypeTotals: false,
  groupDays: null,
  loadingGroupDays: false,
  counterpart: null,
  storeSales: null,
  loadingStoreSales: false,
  counterpartLines: null,
  loadingCounterpartLines: false,
  counterpartLinesError: null,
  investigation: null,
  historyLines: null,
  loadingHistory: false,
  historyError: null,
  paidOuts: {},
};

export const lossPreventionSlice = createSlice({
  // Distinct from the prod slice's "lossPrevention": Redux matches actions on this
  // string alone, so sharing it would move prod and dev together.
  name: "devLossPrevention",
  initialState,
  reducers: {
    setSaleTypes: (state, action: PayloadAction<SaleType[]>) => {
      state.saleTypes = action.payload;
    },
    setLoadingSaleTypes: (state, action: PayloadAction<boolean>) => {
      state.loadingSaleTypes = action.payload;
    },
    setSearchedScope: (state, action: PayloadAction<LpSearchScope | null>) => {
      state.searchedScope = action.payload;
    },
    setNoSaleTypesFound: (state, action: PayloadAction<boolean>) => {
      state.noSaleTypesFound = action.payload;
    },
    setSelectedStoreId: (state, action: PayloadAction<number>) => {
      state.selectedStoreId = action.payload;
    },
    setSelectedStoreNumber: (state, action: PayloadAction<string>) => {
      state.selectedStoreNumber = action.payload;
    },
    setTypeFilter: (state, action: PayloadAction<string>) => {
      state.typeFilter = action.payload;
    },
    setMetric: (state, action: PayloadAction<LpMetric>) => {
      state.metric = action.payload;
    },
    setThreshold: (state, action: PayloadAction<number | null>) => {
      state.threshold = action.payload;
    },
    setStoreTab: (state, action: PayloadAction<LpStoreTab>) => {
      state.storeTab = action.payload;
    },
    setPickedDay: (state, action: PayloadAction<string | null>) => {
      state.pickedDay = action.payload;
    },
    setPickedCashier: (state, action: PayloadAction<string | null>) => {
      state.pickedCashier = action.payload;
    },
    setPickedLane: (state, action: PayloadAction<string | null>) => {
      state.pickedLane = action.payload;
    },
    setPickedHour: (state, action: PayloadAction<string | null>) => {
      state.pickedHour = action.payload;
    },
    setPickedType: (state, action: PayloadAction<string | null>) => {
      state.pickedType = action.payload;
    },
    setSlide: (state, action: PayloadAction<{ subject: LpSubject; slide: string }>) => {
      state.slideBySubject[action.payload.subject] = action.payload.slide;
    },
    setStoreLines: (state, action: PayloadAction<LpStoreLines | null>) => {
      state.storeLines = action.payload;
    },
    setLoadingStoreLines: (state, action: PayloadAction<boolean>) => {
      state.loadingStoreLines = action.payload;
    },
    setStoreLinesError: (state, action: PayloadAction<string | null>) => {
      state.storeLinesError = action.payload;
    },
    setTxFilters: (state, action: PayloadAction<Partial<LpTxFilters>>) => {
      state.txFilters = { ...state.txFilters, ...action.payload };
    },
    setTypeTotals: (state, action: PayloadAction<LpTypeTotals | null>) => {
      state.typeTotals = action.payload;
    },
    setLoadingTypeTotals: (state, action: PayloadAction<boolean>) => {
      state.loadingTypeTotals = action.payload;
    },
    setGroupDays: (state, action: PayloadAction<LpGroupDays | null>) => {
      state.groupDays = action.payload;
    },
    setLoadingGroupDays: (state, action: PayloadAction<boolean>) => {
      state.loadingGroupDays = action.payload;
    },
    setCounterpart: (state, action: PayloadAction<Counterpart | null>) => {
      state.counterpart = action.payload;
    },
    setStoreSales: (state, action: PayloadAction<LpStoreSales | null>) => {
      state.storeSales = action.payload;
    },
    setLoadingStoreSales: (state, action: PayloadAction<boolean>) => {
      state.loadingStoreSales = action.payload;
    },
    setCounterpartLines: (state, action: PayloadAction<LpStoreLines | null>) => {
      state.counterpartLines = action.payload;
    },
    setLoadingCounterpartLines: (state, action: PayloadAction<boolean>) => {
      state.loadingCounterpartLines = action.payload;
    },
    setCounterpartLinesError: (state, action: PayloadAction<string | null>) => {
      state.counterpartLinesError = action.payload;
    },
    setInvestigation: (state, action: PayloadAction<LpInvestigation | null>) => {
      state.investigation = action.payload;
    },
    setHistoryLines: (state, action: PayloadAction<LpHistoryLines | null>) => {
      state.historyLines = action.payload;
    },
    setLoadingHistory: (state, action: PayloadAction<boolean>) => {
      state.loadingHistory = action.payload;
    },
    setHistoryError: (state, action: PayloadAction<string | null>) => {
      state.historyError = action.payload;
    },
    setPaidOuts: (state, action: PayloadAction<{ key: string; rows: LpPaidOut[] }>) => {
      state.paidOuts[action.payload.key] = action.payload.rows;
    },
    /** A different store opens fresh: its Summary, the whole week, nothing picked, no counterpart, the Transactions filters as they open. */
    resetStorePicks: (state) => {
      state.counterpart = null;
      state.investigation = null;
      state.storeTab = "summary";
      state.pickedDay = null;
      state.pickedCashier = null;
      state.pickedLane = null;
      state.pickedHour = null;
      state.pickedType = null;
      state.txFilters = LP_TX_FILTERS_DEFAULT;
    },
    resetCashierSlice: () => initialState,
  },
});

export const {
  setSaleTypes,
  setLoadingSaleTypes,
  setSearchedScope,
  setNoSaleTypesFound,
  setSelectedStoreId,
  setSelectedStoreNumber,
  setTypeFilter,
  setMetric,
  setThreshold,
  setStoreTab,
  setPickedDay,
  setPickedCashier,
  setPickedLane,
  setPickedHour,
  setPickedType,
  setSlide,
  setStoreLines,
  setLoadingStoreLines,
  setStoreLinesError,
  setTxFilters,
  setTypeTotals,
  setLoadingTypeTotals,
  setGroupDays,
  setLoadingGroupDays,
  setCounterpart,
  setStoreSales,
  setLoadingStoreSales,
  setCounterpartLines,
  setLoadingCounterpartLines,
  setCounterpartLinesError,
  setInvestigation,
  setHistoryLines,
  setLoadingHistory,
  setHistoryError,
  setPaidOuts,
  resetStorePicks,
  resetCashierSlice,
} = lossPreventionSlice.actions;
export default lossPreventionSlice.reducer;
