// Hooks
import { useAppSelector } from "../../../../hooks";

// Utils
import { createSelector } from "@reduxjs/toolkit";
import { combinedStoreName } from "../../../../utils/storeIdentity";
import { onDealFirst, pricedItems, stoppedDeals } from "../utils/deals";
import { storeLabels } from "../utils/format";
import { foundCodes, pairCodes, pairNames } from "../utils/lists";
import { weekReadouts } from "../utils/readouts";
import { buildReport, buildStores, weekLoad } from "../utils/report";
import { compPeriods } from "../utils/weeks";

// Interfaces
import type { RootState } from "../../../../store";
import type { DealItem } from "../interfaces";

const comps = (s: RootState) => s.dev.itemComps;
const weekRows = (s: RootState) => comps(s).weekRows;

/* Each is worked out once for every component that reads it: a group's weeks run to tens of thousands of rows. */

export const selectCodes = createSelector(
  [(s: RootState) => comps(s).lists, (s: RootState) => comps(s).pair],
  pairCodes,
);

const selectAllCodes = createSelector([selectCodes], (codes) => [
  ...codes.A,
  ...codes.B,
]);

/**
 * The codes to read sales for. The report's are the two lists'. Your lists' are everything
 * found in them and in the open list, ticked or not. Joined up, so a tick that changes
 * nothing here doesn't start the load again.
 */
const selectWantedCodes = createSelector(
  [
    (s: RootState) => comps(s).view,
    (s: RootState) => comps(s).lists,
    (s: RootState) => comps(s).pair,
    (s: RootState) => comps(s).editing,
    selectAllCodes,
  ],
  (view, lists, pair, editing, compared) =>
    (view === "report"
      ? [...compared]
      : [
          ...new Set(
            lists
              .filter((l) => [pair.A, pair.B, editing].includes(l.id))
              .flatMap(foundCodes),
          ),
        ]
    )
      .sort()
      .join(","),
);

export const selectPeriods = createSelector(
  [(s: RootState) => comps(s).searched?.weekEnding ?? ""],
  compPeriods,
);

const selectReport = createSelector(
  [
    weekRows,
    selectPeriods,
    selectCodes,
    (s: RootState) => comps(s).names,
    (s: RootState) => comps(s).store,
  ],
  buildReport,
);

/** Every item that sold in these weeks, on deal or not. */
const selectNowItems = createSelector(
  [
    weekRows,
    selectPeriods,
    selectCodes,
    (s: RootState) => comps(s).names,
    (s: RootState) => comps(s).store,
  ],
  (weeks, periods, codes, names, store) =>
    pricedItems(
      periods.now.flatMap((d) => weeks[d.end]?.rows ?? []),
      codes,
      names,
      store,
    ),
);

const selectDealItems = createSelector([selectNowItems], onDealFirst);

/** Every item in the weeks before, by code, on deal then or not. */
const selectPriorItems = createSelector(
  [
    weekRows,
    selectPeriods,
    selectCodes,
    (s: RootState) => comps(s).names,
    (s: RootState) => comps(s).store,
  ],
  (weeks, periods, codes, names, store): Partial<Record<string, DealItem>> =>
    Object.fromEntries(
      pricedItems(
        periods.prior.flatMap((d) => weeks[d.end]?.rows ?? []),
        codes,
        names,
        store,
      ).map((i) => [i.code, i]),
    ),
);

const selectStoppedDeals = createSelector(
  [selectNowItems, selectPriorItems],
  stoppedDeals,
);

const selectGroupReport = createSelector(
  [weekRows, selectPeriods, selectCodes],
  buildStores,
);

export const selectLoad = createSelector(
  [
    weekRows,
    (s: RootState) => comps(s).failedWeeks,
    selectPeriods,
    selectAllCodes,
  ],
  weekLoad,
);

/** The weeks before are left out until all of them are in. */
const selectWeekReadouts = createSelector(
  [selectReport, selectLoad, (s: RootState) => comps(s).metric],
  ({ weeks }, { state }, metric) =>
    weekReadouts(
      [...(state.prior === "in" ? weeks.prior : []), ...weeks.now],
      metric,
    ),
);

const selectLabels = createSelector(
  [(s: RootState) => comps(s).stores, (s: RootState) => s.user.assignedStores],
  storeLabels,
);

const selectNames = createSelector(
  [(s: RootState) => comps(s).lists, (s: RootState) => comps(s).pair],
  pairNames,
);

/** What was searched, by name. A storeid that is two shops names both, because its figures are both. */
const selectPlace = createSelector(
  [(s: RootState) => comps(s).searched, (s: RootState) => comps(s).stores],
  (searched, stores) =>
    !searched || searched.group
      ? (searched?.name ?? "")
      : combinedStoreName(
          searched.name,
          Object.values(stores).flatMap((s) =>
            s.storeid === searched.id ? [s.number] : [],
          ),
        ),
);

/** The store or group searched, by name. */
export const usePlace = () => useAppSelector(selectPlace);

/** The two lists' names. */
export const useSideNames = () => useAppSelector(selectNames);

/** Every store's name, by its key. */
export const useStoreLabels = () => useAppSelector(selectLabels);

/** The two lists' codes. */
export const usePairCodes = () => useAppSelector(selectCodes);

/** The codes to read sales for, joined by commas. */
export const useWantedCodes = () => useAppSelector(selectWantedCodes);

/** The weeks being compared. */
export const usePeriods = () => useAppSelector(selectPeriods);

/** The figures for the store picked, or the whole group. */
export const useReport = () => useAppSelector(selectReport);

/** What each week's columns read out, by the day the week ends. */
export const useWeekReadouts = () => useAppSelector(selectWeekReadouts);

/** The items that sold on deal, at the store picked or the whole group, most deal sales first. */
export const useDealItems = () => useAppSelector(selectDealItems);

/** What each item sold in the weeks before, by code, for its change. An item that didn't sell then isn't there. */
export const usePriorItems = () => useAppSelector(selectPriorItems);

/** The items on deal in the weeks before and not in these, as they sold in these. Partial until the weeks before are all in. */
export const useStoppedDeals = () => useAppSelector(selectStoppedDeals);

/** Every store's figures. */
export const useStoreSums = () => useAppSelector(selectGroupReport);

/** Which periods are in, and how many weeks. */
export const useWeekLoad = () => useAppSelector(selectLoad);
