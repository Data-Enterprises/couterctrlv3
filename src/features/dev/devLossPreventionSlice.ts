/**
 * Dev copy of `features/lossPreventionSlice.ts`, mounted at `state.dev.lossPrevention` and read only
 * by `pages/lossPrevention/dev`. Edit this one while changing dev lossPrevention; when dev is
 * promoted, it replaces the prod slice. See src/store/devReducers.ts.
 */

// Utils
import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

// Interfaces
import type {
  CashierDetails,
  CashierTransaction,
  CashierTrend,
  SaleType,
  UniqueCashier,
  TransactionListItem,
  TransactionOverview,
  ThresholdValue,
} from "../../interfaces";
import type { SEARCH_TYPE } from "../searchSlice";
import type { ExceptionLine } from "../../api/exceptionLines";

/** What a Loss Prevention result was searched for: the week's end date and the store or group. */
export interface LpSearchScope {
  singleDate: string;
  type: SEARCH_TYPE;
  lastStore: number;
  lastGroup: number;
}

/** Who or what a list in the store panel is about. */
export type LpSubject = "cashier" | "lane" | "hour";

/** What a figure measures: exception dollars, or how many exceptions. */
export type LpMetric = "amount" | "count";

/** A store panel tab. */
export type LpStoreTab = "summary" | "cashiers" | "lanes" | "hours" | "transactions";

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

/** The Transactions tab with nothing filtered. */
export const LP_TX_FILTERS_NONE: LpTxFilters = { type: "all", cashier: null, lane: null, flaggedOnly: false };

type SelectedCashier = {
  cashier_number: number;
  store_number: string;
};

export interface LossPreventionState {
  // for raw data and the chunked versions for carousel view
  loadingCashierDetails: boolean;
  cashierDetails: CashierDetails[];
  selectedCashierDetails: CashierDetails | null;
  selectedCashierDetailsIdx: number;
  cashierDetailsTrendDirection: number;
  cashierTrends: CashierTrend[];
  baselineDetails: CashierDetails[];
  cashiers: UniqueCashier[];
  selectedCashier: SelectedCashier;
  cashierTransactions: CashierTransaction[];
  transOverviews: TransactionOverview[];
  baselineOverviews: TransactionOverview[];
  transList: TransactionListItem[];
  transactionDrillDown: TransactionListItem[][];
  saleTypes: SaleType[];
  /** The cashiers/preflight call is in flight. Without this the search card
   *  sat inert while it ran, which read as a dead button. */
  loadingSaleTypes: boolean;
  noSaleTypesFound: boolean;
  /** The search the sale types came from. Every later fetch and label reads
   *  this, not the live picker, which other pages move. */
  searchedScope: LpSearchScope | null;
  selectedSaleType: string;
  selectedSaleIds: string[];
  cashierSaleIds: string[];
  salesThreshold: ThresholdValue | null;
  qtyThreshold: ThresholdValue | null;
  transModalOpen: boolean;
  filterModalOpen: boolean;
  filterType: string;
  saleDateFilter: string;
  upcFilter: string;
  descFilter: string;
  availablePriceTypes: string[];
  selectedPriceTypes: string[];
  fetchingCashierTransactions: boolean;
  selectedStoreId: number;
  // storeid alone doesn't identify a location — a few storeids carry two
  // store_numbers (see utils/storeIdentity), and selecting on the id would
  // highlight both rows and load the wrong one's transactions.
  selectedStoreNumber: string;
  // Day-of-week filter for the store list. cashiers/ aggregates per store over
  // the whole range and its baseline (trend) carries no date at all, so a
  // single day can't be derived client-side — it is fetched on demand.
  /** YYYY-MM-DD, or null for the whole week. */
  selectedDay: string | null;
  /** Per-store totals for selectedDay. */
  dayDetails: CashierDetails[];
  /** The same weekday from the two baseline weeks, summed per store — so the
   *  existing "divide the baseline by 2" grading math applies unchanged. */
  dayBaselineDetails: CashierDetails[];
  loadingDay: boolean;
  noRowsReturned: boolean;
  noTransMsg: boolean;
  transIdFilter: string;
  gridPages: number;
  currentGridPage: number;
  pageText: string;
  searchString: string;
  transactionLoadingMessage: string;
  viewTransactionsMobile: boolean;
  /** The type picker: "all" or one exception type. Every figure on the page follows it. */
  typeFilter: string;
  /** What the grades measure. */
  metric: LpMetric;
  /** The grading threshold in percent over the usual week; null while its box is cleared. */
  threshold: number | null;
  /** The open store tab. */
  storeTab: LpStoreTab;
  /** The day picked on the store's day cards, shared by every tab; null for the whole week. */
  pickedDay: string | null;
  /** The picked row on the Cashiers, Lanes and Hours tabs, by key. */
  pickedCashier: string | null;
  pickedLane: string | null;
  pickedHour: string | null;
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
}

const initialState: LossPreventionState = {
  loadingCashierDetails: false,
  cashierDetails: [],
  selectedCashierDetails: null,
  cashierTrends: [],
  baselineDetails: [],
  cashierTransactions: [],
  saleTypes: [],
  loadingSaleTypes: false,
  noSaleTypesFound: false,
  searchedScope: null,
  selectedSaleType: "",
  transModalOpen: false,
  cashiers: [],
  transOverviews: [],
  baselineOverviews: [],
  selectedCashier: { cashier_number: 0, store_number: "" },
  selectedSaleIds: [],
  transList: [],
  cashierSaleIds: [],
  salesThreshold: null,
  qtyThreshold: null,
  filterModalOpen: false,
  filterType: "",
  saleDateFilter: "",
  upcFilter: "",
  descFilter: "",
  availablePriceTypes: [],
  selectedPriceTypes: [],
  fetchingCashierTransactions: false,
  transactionDrillDown: [],
  selectedStoreId: 0,
  selectedStoreNumber: "",
  selectedDay: null,
  dayDetails: [],
  dayBaselineDetails: [],
  loadingDay: false,
  noRowsReturned: false,
  noTransMsg: false,
  transIdFilter: "",
  gridPages: 0,
  currentGridPage: 0,
  pageText: "1",
  searchString: "",
  selectedCashierDetailsIdx: -1,
  cashierDetailsTrendDirection: 0,
  transactionLoadingMessage: "",
  viewTransactionsMobile: false,
  typeFilter: "all",
  metric: "amount",
  threshold: 5,
  storeTab: "summary",
  pickedDay: null,
  pickedCashier: null,
  pickedLane: null,
  pickedHour: null,
  slideBySubject: { cashier: "types", lane: "types", hour: "types" },
  storeLines: null,
  loadingStoreLines: false,
  storeLinesError: null,
  txFilters: LP_TX_FILTERS_NONE,
  typeTotals: null,
  loadingTypeTotals: false,
  groupDays: null,
  loadingGroupDays: false,
};

export const lossPreventionSlice = createSlice({
  // Distinct from the prod slice's "lossPrevention": Redux matches actions on this
  // string alone, so sharing it would move prod and dev together.
  name: "devLossPrevention",
  initialState,
  reducers: {
    setLoadingCashierDetails: (state, action: PayloadAction<boolean>) => {
      state.loadingCashierDetails = action.payload;
    },
    setCashierDetails: (state, action: PayloadAction<CashierDetails[]>) => {
      state.cashierDetails = action.payload;
    },
    setCashierTrends: (state, action: PayloadAction<CashierTrend[]>) => {
      state.cashierTrends = action.payload;
    },
    setBaselineDetails: (state, action: PayloadAction<CashierDetails[]>) => {
      state.baselineDetails = action.payload;
    },
    setCashierTransactions: (
      state,
      action: PayloadAction<CashierTransaction[]>,
    ) => {
      state.cashierTransactions = action.payload;
    },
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
    setSelectedSaleType: (state, action: PayloadAction<string>) => {
      state.selectedSaleType = action.payload;
    },
    setTransModalOpen: (state, action: PayloadAction<boolean>) => {
      state.transModalOpen = action.payload;
      state.noRowsReturned = false;
    },
    setCashiers: (state, action: PayloadAction<UniqueCashier[]>) => {
      state.cashiers = action.payload;
    },
    setSelectedCashier: (state, action: PayloadAction<SelectedCashier>) => {
      state.selectedCashier = action.payload;
    },
    setSelectedSaleIds: (state, action: PayloadAction<string[]>) => {
      state.selectedSaleIds = action.payload;
    },
    setTransList: (state, action: PayloadAction<TransactionListItem[]>) => {
      state.transList = action.payload;
    },
    setCashierSaleIds: (state, action: PayloadAction<string[]>) => {
      state.cashierSaleIds = action.payload;
    },
    setSaleDateFilter: (state, action: PayloadAction<string>) => {
      state.saleDateFilter = action.payload;
    },
    setUpcFilter: (state, action: PayloadAction<string>) => {
      state.upcFilter = action.payload;
    },
    setDescFilter: (state, action: PayloadAction<string>) => {
      state.descFilter = action.payload;
    },
    setTransIdFilter: (state, action: PayloadAction<string>) => {
      state.transIdFilter = action.payload;
    },
    setSalesThreshold: (state, action: PayloadAction<ThresholdValue | null>) => {
      state.salesThreshold = action.payload;
    },
    setQtyThreshold: (state, action: PayloadAction<ThresholdValue | null>) => {
      state.qtyThreshold = action.payload;
    },
    setFilterModalOpen: (state, action: PayloadAction<boolean>) => {
      state.filterModalOpen = action.payload;
    },
    setFilterType: (state, action: PayloadAction<string>) => {
      state.filterType = action.payload;
    },
    setTransactionLoadingMessage: (state, action: PayloadAction<string>) => {
      state.transactionLoadingMessage = action.payload;
    },
    // setAvailablePriceTypes: (state, action: PayloadAction<string[]>) => {
    //   state.availablePriceTypes = action.payload;
    // },
    setSelectedPriceTypes: (state, action: PayloadAction<string[]>) => {
      state.selectedPriceTypes = action.payload;
    },
    setFetchingCashierTransactions: (state, action: PayloadAction<boolean>) => {
      state.fetchingCashierTransactions = action.payload;
    },
    setTransactionDrillDown: (
      state,
      action: PayloadAction<TransactionListItem[][]>,
    ) => {
      state.transactionDrillDown = action.payload;
      if (action.payload.length === 0) {
        state.noRowsReturned = true;
      } else {
        state.noRowsReturned = false;
      }
    },
    setSelectedStoreId: (state, action: PayloadAction<number>) => {
      state.selectedStoreId = action.payload;
    },
    setSelectedStoreNumber: (state, action: PayloadAction<string>) => {
      state.selectedStoreNumber = action.payload;
    },
    setSelectedDay: (state, action: PayloadAction<string | null>) => {
      state.selectedDay = action.payload;
    },
    setDayDetails: (state, action: PayloadAction<CashierDetails[]>) => {
      state.dayDetails = action.payload;
    },
    setDayBaselineDetails: (state, action: PayloadAction<CashierDetails[]>) => {
      state.dayBaselineDetails = action.payload;
    },
    setLoadingDay: (state, action: PayloadAction<boolean>) => {
      state.loadingDay = action.payload;
    },
    toggleNoTransMsg: (state, action: PayloadAction<boolean>) => {
      state.noTransMsg = action.payload;
    },
    setGridPages: (state, action: PayloadAction<number>) => {
      state.gridPages = action.payload;
    },
    setCurrentGridPage: (state, action: PayloadAction<number>) => {
      state.currentGridPage = action.payload;
    },
    setPageText: (state, action: PayloadAction<string>) => {
      state.pageText = action.payload;
    },
    // resetGridPages: (state) => {
    //   state.gridPages = 0;
    //   state.currentGridPage = 0;
    //   state.pageText = "1";
    // },
    setSearchString: (state, action: PayloadAction<string>) => {
      state.searchString = action.payload;
    },
    setSelectedCashierDetails: (
      state,
      action: PayloadAction<CashierDetails | null>,
    ) => {
      const data = action.payload;
      state.selectedCashierDetails = data;
      if (data === null) {
        state.selectedCashierDetailsIdx = -1;
      } else {
        const idx = state.cashierDetails.findIndex(
          (c) => c.storeid === data.storeid,
        );
        state.selectedCashierDetailsIdx = idx;
      }
    },
    reQuery: (state) => {
      state.cashierTransactions = [];
      state.selectedSaleIds = [];
      state.cashierSaleIds = [];
      state.transList = [];
      state.transactionDrillDown = [];
      state.noRowsReturned = false;
      state.noTransMsg = false;
      state.availablePriceTypes = [];
      state.cashiers = [];
      state.selectedCashierDetails = null;
      state.selectedCashierDetailsIdx = -1;
      state.selectedCashier = { cashier_number: 0, store_number: "" };
      state.cashierDetailsTrendDirection = 0;
      state.transOverviews = [];
      state.baselineOverviews = [];
      state.transactionLoadingMessage = "";
      if (state.viewTransactionsMobile) {
        state.viewTransactionsMobile = false;
      }
    },
    setTransOverviews: (
      state,
      action: PayloadAction<TransactionOverview[]>,
    ) => {
      state.transOverviews = action.payload;
    },
    setBaselineOverviews: (
      state,
      action: PayloadAction<TransactionOverview[]>,
    ) => {
      state.baselineOverviews = action.payload;
    },
    setViewTransactionsMobile: (state, action: PayloadAction<boolean>) => {
      state.viewTransactionsMobile = action.payload;
    },
    setCashierDetailsTrendDirection: (state, action: PayloadAction<number>) => {
      state.cashierDetailsTrendDirection = action.payload;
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
    /** A different store opens fresh: its Summary, the whole week, nothing picked or filtered. */
    resetStorePicks: (state) => {
      state.storeTab = "summary";
      state.pickedDay = null;
      state.pickedCashier = null;
      state.pickedLane = null;
      state.pickedHour = null;
      state.txFilters = LP_TX_FILTERS_NONE;
    },
    resetCashierSlice: () => initialState,
  },
});

export const {
  setSearchedScope,
  setLoadingCashierDetails,
  setCashierDetails,
  setCashierTrends,
  setCashierTransactions,
  setSaleTypes,
  setLoadingSaleTypes,
  setNoSaleTypesFound,
  setSelectedSaleType,
  setTransModalOpen,
  setCashiers,
  setSelectedCashier,
  setSelectedSaleIds,
  setTransList,
  setCashierSaleIds,
  setSaleDateFilter,
  setUpcFilter,
  setDescFilter,
  setSalesThreshold,
  setQtyThreshold,
  setFilterModalOpen,
  setFilterType,
  // setAvailablePriceTypes,
  setSelectedPriceTypes,
  setFetchingCashierTransactions,
  setTransactionDrillDown,
  setSelectedStoreId,
  setSelectedStoreNumber,
  setSelectedDay,
  setDayDetails,
  setDayBaselineDetails,
  setLoadingDay,
  toggleNoTransMsg,
  resetCashierSlice,
  setTransIdFilter,
  setGridPages,
  // resetGridPages,
  setCurrentGridPage,
  setPageText,
  setSearchString,
  reQuery,
  setTransOverviews,
  setBaselineOverviews,
  setBaselineDetails,
  setSelectedCashierDetails,
  setCashierDetailsTrendDirection,
  setTransactionLoadingMessage,
  setViewTransactionsMobile,
  setTypeFilter,
  setMetric,
  setThreshold,
  setStoreTab,
  setPickedDay,
  setPickedCashier,
  setPickedLane,
  setPickedHour,
  setSlide,
  setStoreLines,
  setLoadingStoreLines,
  setStoreLinesError,
  setTxFilters,
  resetStorePicks,
  setTypeTotals,
  setLoadingTypeTotals,
  setGroupDays,
  setLoadingGroupDays,
} = lossPreventionSlice.actions;
export default lossPreventionSlice.reducer;
