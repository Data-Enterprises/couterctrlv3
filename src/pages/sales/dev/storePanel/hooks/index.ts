// Hooks
import { useEffect, useLayoutEffect, useMemo } from "react";
import {
  useAppDispatch,
  useAppSelector,
  useStoreName,
} from "../../../../../hooks";
import { useToast } from "../../../../../components/toasts/hooks/useToast";
import { useSalesCtx } from "../../hooks";

// Redux
import {
  setSubSales,
  setHourlySales,
  setHourlySalesLastWeek,
  setHourlySalesLastYear,
  setPeriodSubSales,
} from "../../../../../features/dev/devSalesSlice";
import {
  clearPopupSelections,
  cacheStoreData,
  failStorePart,
  landStorePart,
  openStoreRead,
} from "../../../../../features/dev/devSalesLedgerSlice";

// API
import { getHourly } from "../../../../../api/sales";
import { getSubDeptDailySales } from "../../../../../api/salesReads";

// Utils
import { shiftIso } from "../../../../../utils/grading";
import { sameWeekDayLastYear } from "../../../../../utils";
import {
  applyStoreNumberToName,
  scopeToStoreNumber,
} from "../../utils/ledgerUtils";
import {
  ALL_PARTS,
  buildDateLabels,
  buildWeekWindow,
  readOf,
  storeReadKey,
} from "../utils";

// Interfaces
import type {
  HourlySale,
  StoreSelection,
  SubSale,
} from "../../../../../interfaces";
import type { PopupPart } from "../interfaces";

/**
 * Stores whose six calls are already in the air.
 *
 * Outside the component because it has to survive a remount, which is the
 * whole case it exists for. Keyed as the slice's `storeRead` is.
 */
const inFlightStores = new Set<string>();

/** The searched week and its comparison weeks: the week the ledger searched,
 *  else the picker's date before Sales has searched. */
export const useWeekWindow = () => {
  const singleDate = useAppSelector(
    (state) => state.dev.salesLedger.searchedDate ?? state.search.singleDate,
  );
  return useMemo(() => buildWeekWindow(singleDate), [singleDate]);
};

/** The KPI strip's date lines, following the picked day. */
export const useDateLabels = () => {
  const { selectedDate } = useSalesCtx();
  const window = useWeekWindow();
  return buildDateLabels(window, selectedDate);
};

/**
 * The open store's name as the left-hand row shows it: resolved via
 * assignedStores, then, for co-located stores only, the embedded number
 * swapped to this location's.
 */
export const useStoreNames = (selection: StoreSelection) => {
  const resolvedStoreName = useStoreName(
    selection.storeId,
    selection.storeName,
  );
  const headerStoreName = applyStoreNumberToName(
    resolvedStoreName,
    selection.storeNumber,
    selection.storeNumbersForId,
  );
  return { resolvedStoreName, headerStoreName };
};

/** Loads the open store's six row sets (subs and hourly, for this week, last
 *  week and last year) into the ledger slice, each as it lands. Returns whether
 *  any of that store's rows are still on their way. */
export const useStorePanelFetch = (selection: StoreSelection) => {
  const dispatch = useAppDispatch();
  const context = useAppSelector((state) => state.app);
  const toast = useToast();
  const { storeRead, storeCache } = useSalesCtx();
  const { twStart, twEnd, lwStart, lwEnd, lyStart, lyEnd } = useWeekWindow();
  const storeKey = storeReadKey(
    selection.storeId,
    selection.storeNumber,
    twStart,
  );

  // A layout effect, so these six go out ahead of Summary's own reads, which
  // its cards' effects send in the same commit.
  useLayoutEffect(() => {
    // Remounting on this exact store (e.g. navigating away and back) keeps
    // its rows and what was open in it.
    const inFlight = inFlightStores.has(storeKey);
    if (
      readOf(storeRead, storeKey, ALL_PARTS) === "ready" ||
      (storeRead.key === storeKey && inFlight)
    )
      return;
    dispatch(clearPopupSelections());
    dispatch(openStoreRead(storeKey));
    // Held from an earlier visit, so the panel paints on this tick, or already
    // asked for (StrictMode's second mount, or a store left and come back to
    // before it answered).
    if (storeCache[storeKey] || inFlight) return;
    // A read lands on its own; one that answers with an error has no rows.
    const land = (
      part: PopupPart,
      read: ReturnType<typeof getSubDeptDailySales>,
    ) =>
      read.then(
        (resp) => {
          const rows =
            resp.data.error === 0
              ? scopeToStoreNumber<SubSale | HourlySale>(
                  resp.data.subs,
                  selection.storeNumber,
                )
              : [];
          dispatch(landStorePart({ key: storeKey, part, rows }));
          return rows;
        },
        (err) => {
          dispatch(failStorePart({ key: storeKey, part }));
          throw err;
        },
      );
    const subs = (start: string, end: string) =>
      getSubDeptDailySales(
        context.url,
        context.token,
        context.apiEnv,
        start,
        end,
        0,
        selection.storeId,
      );
    const hours = (start: string, end: string) =>
      getHourly(
        context.url,
        context.token,
        start,
        end,
        0,
        selection.storeId,
        1,
      );
    inFlightStores.add(storeKey);
    const reads = [
      land("rawSubs", subs(twStart, twEnd)),
      land("rawLWSubs", subs(lwStart, lwEnd)),
      land("rawLYSubs", subs(lyStart, lyEnd)),
      land("rawHourly", hours(twStart, twEnd)),
      land("rawLWHourly", hours(lwStart, lwEnd)),
      land("rawLYHourly", hours(lyStart, lyEnd)),
    ];
    // Each shows as it lands; the store is cached only once all six are in,
    // and a failure is one toast, however many of the six it took.
    Promise.allSettled(reads)
      .then((done) => {
        if (done.some((d) => d.status === "rejected")) {
          toast.error(`Could not read ${selection.storeName}'s sales`);
          return;
        }
        const rows = done.map(
          (d) => (d as PromiseFulfilledResult<(SubSale | HourlySale)[]>).value,
        );
        const [rawSubs, rawLWSubs, rawLYSubs] = rows.slice(0, 3) as SubSale[][];
        const [rawHourly, rawLWHourly, rawLYHourly] = rows.slice(
          3,
        ) as HourlySale[][];
        dispatch(
          cacheStoreData({
            key: storeKey,
            data: {
              rawSubs,
              rawLWSubs,
              rawLYSubs,
              rawHourly,
              rawLWHourly,
              rawLYHourly,
            },
          }),
        );
      })
      .finally(() => inFlightStores.delete(storeKey));
  }, [storeKey]);

  return readOf(storeRead, storeKey, ALL_PARTS) === "loading";
};

/** Where the given reads stand for this store's panel this week. */
export const useStoreReadOf = (
  storeId: number,
  storeNumber: string,
  parts: PopupPart[],
) => {
  const { storeRead } = useSalesCtx();
  const { twStart } = useWeekWindow();
  return readOf(storeRead, storeReadKey(storeId, storeNumber, twStart), parts);
};

/** Narrows the open store's rows to the picked day (or the matched week) for
 *  the Sub depts and Hourly tabs. With no rows it empties them, so a store
 *  that has none never shows the last one's. */
export const useDayScopedSales = () => {
  const dispatch = useAppDispatch();
  const {
    selectedDate,
    rawSubs,
    rawLWSubs,
    rawLYSubs,
    rawHourly,
    rawLWHourly,
    rawLYHourly,
  } = useSalesCtx();
  const { lwWeekDates, lyWeekDates } = useWeekWindow();

  useEffect(() => {
    if (selectedDate === null) {
      // The raw LW/LY arrays can include days that don't actually correspond
      // to any day in this TW week (the LY range is deliberately widened
      // around holidays, and the underlying data itself is fragmented) —
      // filter down to the exact matched date set before aggregating, same
      // as buildLedgerRows already does for the store-level totals, so the
      // sub-dept/hourly figures agree with the KPI header above them.
      const lwDateSet = new Set(lwWeekDates);
      const lyDateSet = new Set(lyWeekDates);
      dispatch(setSubSales(rawSubs));
      dispatch(
        setPeriodSubSales({
          subs: rawLWSubs.filter((s) =>
            lwDateSet.has(s.sale_date.split("T")[0]),
          ),
          period: 2,
        }),
      );
      dispatch(
        setPeriodSubSales({
          subs: rawLYSubs.filter((s) =>
            lyDateSet.has(s.sale_date.split("T")[0]),
          ),
          period: 3,
        }),
      );
      dispatch(setHourlySales(rawHourly));
      dispatch(
        setHourlySalesLastWeek(
          rawLWHourly.filter((h) => lwDateSet.has(h.sale_date.split("T")[0])),
        ),
      );
      dispatch(
        setHourlySalesLastYear(
          rawLYHourly.filter((h) => lyDateSet.has(h.sale_date.split("T")[0])),
        ),
      );
    } else {
      dispatch(
        setSubSales(
          rawSubs.filter((s) => s.sale_date.startsWith(selectedDate)),
        ),
      );
      const lwDay = shiftIso(selectedDate, -7);
      const lyDay = sameWeekDayLastYear(selectedDate).date;
      dispatch(
        setPeriodSubSales({
          subs: rawLWSubs.filter((s) => s.sale_date.startsWith(lwDay)),
          period: 2,
        }),
      );
      dispatch(
        setPeriodSubSales({
          subs: rawLYSubs.filter((s) => s.sale_date.startsWith(lyDay)),
          period: 3,
        }),
      );
      dispatch(
        setHourlySales(
          rawHourly.filter((h) => h.sale_date.startsWith(selectedDate)),
        ),
      );
      dispatch(
        setHourlySalesLastWeek(
          rawLWHourly.filter((h) => h.sale_date.startsWith(lwDay)),
        ),
      );
      dispatch(
        setHourlySalesLastYear(
          rawLYHourly.filter((h) => h.sale_date.startsWith(lyDay)),
        ),
      );
    }
  }, [
    selectedDate,
    rawSubs,
    rawLWSubs,
    rawLYSubs,
    rawHourly,
    rawLWHourly,
    rawLYHourly,
  ]);
};
