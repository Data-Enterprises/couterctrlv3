// Hooks
import { useEffect, useMemo, useRef } from "react";
import { useAppDispatch } from "../../../../hooks";
import { useLossPreventionCtx } from ".";
import { searchKeyOf } from "./totals";

// Redux
import { setLoadingStoreSales, setStoreSales } from "../../../../features/dev/devLossPreventionSlice";

// API
import { getStoreDailySales } from "../../../../api/salesReads";

// Utils
import { shiftDays } from "../utils";
import { weekDaysOf } from "../utils/days";
import { groupSales, salesOver, usualSales } from "../utils/rates";

/**
 * Every store's sales by day for the search and the two weeks before, for the exception rates: one read per search,
 * kept in the slice. A failed read leaves the rates blank rather than failing the page.
 */
export const useStoreSales = () => {
  const ctx = useLossPreventionCtx();
  const dispatch = useAppDispatch();
  const { params, apiEnv } = ctx;
  const key = ctx.searchedScope ? searchKeyOf(params) : "";
  const cached = ctx.storeSales?.key ?? "";
  // The read already sent for this key; StrictMode runs the effect twice and the slice has not caught up yet.
  const sent = useRef("");

  useEffect(() => {
    if (!key || cached === key || sent.current === key) return;
    sent.current = key;
    dispatch(setLoadingStoreSales(true));
    getStoreDailySales(params.url, params.token, apiEnv, params.lpBaseStart, params.lpEnd, params.useGroups, params.searchValue)
      .then((resp) => {
        if (sent.current !== key) return;
        const rows = resp.data?.error === 0 ? (resp.data.sales ?? []) : [];
        dispatch(setStoreSales({ key, byStore: groupSales(rows) }));
      })
      .catch(() => {
        if (sent.current === key) dispatch(setStoreSales({ key, byStore: {} }));
      })
      .finally(() => {
        if (sent.current !== key) return;
        // The next search empties the slice, and may be for the same store and week.
        sent.current = "";
        dispatch(setLoadingStoreSales(false));
      });
    // params is rebuilt every render; key carries everything it holds that matters.
  }, [key, cached, apiEnv, dispatch]);
};

/**
 * The open store's sales for the week, or the picked day, and its usual: what its exception rates are measured
 * against. The same day scope as its exception figures; zero until the sales read lands.
 */
export const useOpenStoreSales = () => {
  const { storeSales, selectedStoreId, selectedStoreNumber, pickedDay, params } = useLossPreventionCtx();
  return useMemo(() => {
    const key = `${selectedStoreId}|${selectedStoreNumber}`;
    const days = pickedDay ? [pickedDay] : weekDaysOf(params.lpStart);
    const before = days.flatMap((d) => [shiftDays(d, -7), shiftDays(d, -14)]);
    return { week: salesOver(storeSales, key, days), usual: usualSales(salesOver(storeSales, key, before)) };
  }, [storeSales, selectedStoreId, selectedStoreNumber, pickedDay, params.lpStart]);
};
