// Hooks
import { useStore } from "react-redux";
import { useAppDispatch } from "../../../../../../hooks";
import { useSalesCtx } from "../../../hooks";
import { useWeekWindow } from "../../hooks";

// Redux
import { rememberCounterpart } from "../../../../../../features/dev/devSalesCacheSlice";
import {
  cacheRecapExceptions,
  cacheRecapItems,
  cacheRecapMix,
  cacheTopItemsTy,
  setTopItems,
} from "../../../../../../features/dev/devSalesLedgerSlice";

// API
import {
  getTopItems,
  TOP_ITEMS_FETCH,
  TOP_ITEMS_SHOWN,
  type TopItemsResponse,
} from "../../../../../../api/topItems";

// Utils
import { sameWeekDayLastYear } from "../../../../../../utils";
import { shiftIsoDay } from "../../../../../../utils/dates";
import { loadWeekExceptions } from "../../summary/utils/recapExceptionsLoad";
import { foldItems } from "../../summary/utils/recapItems";
import { dayKey, isCacheableDay } from "../../summary/utils/recapKeys";
import { loadDayRows } from "../../summary/utils/recapLoad";
import { mixForDay } from "../../summary/utils/recapMix";
import { compareWindows, rankBySales } from "../../top200/utils/topItems";
import {
  counterpartKey,
  readCounterpartHours,
  readCounterpartSubs,
} from "../../utils/counterpart";

// Interfaces
import type { RootState } from "../../../../../../store";
import type { RecapMix } from "../../summary/interfaces";
import type { OtherStore } from "../../interfaces";

/**
 * What a list needs that the panel may not have read yet. Each answers from
 * what its tab already keeps, else reads it and leaves it there for the tab.
 * Anything that can't be read rejects, so no list is made from part of it.
 *
 * They look in the store as they run, not at the last render's copy: one
 * export makes several lists, and a later one can use what an earlier one read.
 */
export const useExportReads = (storeId: number, storeNumber: string) => {
  const dispatch = useAppDispatch();
  const store = useStore<RootState>();
  const { url, token, apiEnv, selectedDate } = useSalesCtx();
  const week = useWeekWindow();
  const { twStart, twEnd, twRealDates } = week;

  /** Each day's item count and price mix, as Summary keeps them. */
  const dayMixes = async (dates: string[]) => {
    const days = await Promise.all(
      dates.map(async (date): Promise<[string, RecapMix]> => {
        const key = dayKey(storeId, storeNumber, date);
        const held = store.getState().dev.salesLedger.recapMix[key];
        if (held) return [date, held];
        const rows = await loadDayRows(url, token, storeId, storeNumber, date);
        const mix = mixForDay(rows);
        dispatch(cacheRecapMix({ key, mix }));
        if (isCacheableDay(date))
          dispatch(cacheRecapItems({ key, items: foldItems(rows) }));
        return [date, mix];
      }),
    );
    return Object.fromEntries(days);
  };

  /** The week's exceptions by day. */
  const weekExceptions = async () => {
    const key = `${storeId}__${storeNumber}__${twStart}__${twEnd}`;
    const held = store.getState().dev.salesLedger.recapExceptions[key];
    if (held) return held;
    const byDay = await loadWeekExceptions(url, token, storeId, twRealDates);
    dispatch(cacheRecapExceptions({ key, byDay }));
    return byDay;
  };

  const askTopItems = async (storeid: number, from: string, to: string) => {
    const { data } = await getTopItems(url, token, storeid, from, to, TOP_ITEMS_FETCH);
    const answer: TopItemsResponse = data;
    if (answer.error !== 0)
      throw new Error(answer.msg || "Could not read top items");
    return { rows: answer.items ?? [], points: answer.price_points ?? [] };
  };

  /** The Top 200 tab's list, for the week or the picked day. */
  const topItems = async () => {
    const from = selectedDate ?? twStart;
    const to = selectedDate ?? twEnd;
    const key = `${storeId}__${from}__${to}`;
    let entry = store.getState().dev.salesLedger.topItemsCache[key];
    if (!entry) {
      const lw = selectedDate && shiftIsoDay(selectedDate, -7);
      const ly = selectedDate && sameWeekDayLastYear(selectedDate).date;
      const [ty, lastWeek, lastYear] = await Promise.all([
        askTopItems(storeId, from, to),
        askTopItems(storeId, lw || week.lwStart, lw || week.lwEnd),
        askTopItems(storeId, ly || week.lyStart, ly || week.lyEnd),
      ]);
      entry = { ...ty, lw: lastWeek.rows, ly: lastYear.rows };
      dispatch(setTopItems({ key, data: entry }));
    }
    return compareWindows(
      rankBySales(entry.rows, TOP_ITEMS_SHOWN),
      entry.lw,
      entry.ly,
    );
  };

  /** One store's top items for the whole week, as the two-store tab lists them. */
  const weekTopItems = async (storeid: number) => {
    const key = `${storeid}__${twStart}__${twEnd}`;
    const { topItemsCache, topItemsTyCache } = store.getState().dev.salesLedger;
    const held = topItemsCache[key] ?? topItemsTyCache[key];
    if (held) return held.rows;
    const side = await askTopItems(storeid, twStart, twEnd);
    dispatch(cacheTopItemsTy({ key, ...side }));
    return side.rows;
  };

  /** The other store's three weeks of sub depts. */
  const otherSubs = async (other: OtherStore) => {
    const key = counterpartKey(other, week);
    const held = store.getState().dev.salesCache.counterpart[key];
    if (held) return held;
    const value = await readCounterpartSubs({ url, token, apiEnv }, other, week, true);
    dispatch(rememberCounterpart({ key, value }));
    return value;
  };

  /** The other store's three weeks of hours. */
  const otherHours = (other: OtherStore) =>
    readCounterpartHours({ url, token }, other, week, true);

  return { dayMixes, weekExceptions, topItems, weekTopItems, otherSubs, otherHours };
};
