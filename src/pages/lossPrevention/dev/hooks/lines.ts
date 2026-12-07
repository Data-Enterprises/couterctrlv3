// Hooks
import { useEffect, useRef } from "react";
import { useAppDispatch } from "../../../../hooks";
import { useLossPreventionCtx } from ".";

// Redux
import {
  setCounterpartLines,
  setCounterpartLinesError,
  setLoadingCounterpartLines,
  setLoadingStoreLines,
  setStoreLines,
  setStoreLinesError,
} from "../../../../features/dev/devLossPreventionSlice";

// Utils
import { loadWeekExceptions } from "../../../../utils/exceptionLinesLoad";

// Interfaces
import type { ExceptionLine } from "../../../../api/exceptionLines";

/** The cache key for one store location's lines in one searched week. */
export const storeLinesKey = (storeId: number, storeNumber: string, weekStart: string) =>
  `${storeId}|${storeNumber}|${weekStart}`;

const NONE: ExceptionLine[] = [];

/**
 * The open store's exception lines: this week and the two weeks before.
 *
 * Read once per store and week and kept in the slice, so switching tabs or
 * coming back to the page doesn't read again. Both windows go out together; an
 * answer that arrives after a different store was opened is dropped.
 */
export const useStoreLines = (storeId: number, storeNumber: string) => {
  const ctx = useLossPreventionCtx();
  const dispatch = useAppDispatch();
  const { url, token, lpStart, lpEnd, lpBaseStart, lpBaseEnd } = ctx.params;
  const key = storeId ? storeLinesKey(storeId, storeNumber, lpStart) : "";
  const cachedKey = ctx.storeLines?.key ?? "";
  const latest = useRef("");

  useEffect(() => {
    if (!key || cachedKey === key) return;
    latest.current = key;
    dispatch(setLoadingStoreLines(true));
    dispatch(setStoreLinesError(null));
    Promise.all([
      loadWeekExceptions(url, token, storeId, storeNumber, lpStart, lpEnd),
      loadWeekExceptions(url, token, storeId, storeNumber, lpBaseStart, lpBaseEnd),
    ])
      .then(([week, usual]) => {
        if (latest.current !== key) return;
        dispatch(setStoreLines({ key, week, usual }));
      })
      .catch((err: Error) => {
        if (latest.current !== key) return;
        dispatch(setStoreLinesError(err.message || "Exceptions could not be read"));
      })
      .finally(() => {
        if (latest.current === key) dispatch(setLoadingStoreLines(false));
      });
  }, [key, cachedKey, url, token, storeId, storeNumber, lpStart, lpEnd, lpBaseStart, lpBaseEnd, dispatch]);

  const ready = ctx.storeLines?.key === key;
  return {
    week: ready ? ctx.storeLines!.week : NONE,
    usual: ready ? ctx.storeLines!.usual : NONE,
    loading: ctx.loadingStoreLines,
    error: ctx.storeLinesError,
  };
};

/**
 * The counterpart's exception lines, this week and the two weeks before, read once per counterpart and week and
 * kept beside the open store's, for the Types and Hours comparisons. Nothing is read without a counterpart.
 */
export const useCounterpartLines = () => {
  const ctx = useLossPreventionCtx();
  const dispatch = useAppDispatch();
  const { url, token, lpStart, lpEnd, lpBaseStart, lpBaseEnd } = ctx.params;
  const cp = ctx.counterpart;
  const key = cp ? storeLinesKey(cp.storeid, cp.storeNumber, lpStart) : "";
  const cachedKey = ctx.counterpartLines?.key ?? "";
  // The read already sent for this key, so a second effect run (StrictMode) does not send it again.
  const sent = useRef("");

  useEffect(() => {
    if (!cp || !key || cachedKey === key || sent.current === key) return;
    sent.current = key;
    dispatch(setLoadingCounterpartLines(true));
    dispatch(setCounterpartLinesError(null));
    Promise.all([
      loadWeekExceptions(url, token, cp.storeid, cp.storeNumber, lpStart, lpEnd),
      loadWeekExceptions(url, token, cp.storeid, cp.storeNumber, lpBaseStart, lpBaseEnd),
    ])
      .then(([week, usual]) => {
        if (sent.current === key) dispatch(setCounterpartLines({ key, week, usual }));
      })
      .catch((err: Error) => {
        if (sent.current === key) dispatch(setCounterpartLinesError(err.message || "Exceptions could not be read"));
      })
      .finally(() => {
        if (sent.current === key) dispatch(setLoadingCounterpartLines(false));
      });
  }, [key, cachedKey, cp, url, token, lpStart, lpEnd, lpBaseStart, lpBaseEnd, dispatch]);

  const ready = !!key && ctx.counterpartLines?.key === key;
  return {
    week: ready ? ctx.counterpartLines!.week : NONE,
    usual: ready ? ctx.counterpartLines!.usual : NONE,
    loading: ctx.loadingCounterpartLines,
    error: ctx.counterpartLinesError,
  };
};
