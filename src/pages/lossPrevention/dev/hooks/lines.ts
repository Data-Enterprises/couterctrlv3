// Hooks
import { useEffect } from "react";
import { useAppDispatch } from "../../../../hooks";
import { useLossPreventionCtx } from ".";

// Redux
import {
  setCounterpartLines,
  setCounterpartLinesError,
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

/** Where each kind of lines is kept in the slice. */
const SLOTS = {
  store: { keep: setStoreLines, fail: setStoreLinesError },
  counterpart: { keep: setCounterpartLines, fail: setCounterpartLinesError },
};

/** The lines each slot is after now. Held outside React because the rail that asked for a store is gone once another is
 *  picked, and its late answer must not stand in for the store on screen. */
const wanted: Record<keyof typeof SLOTS, string> = { store: "", counterpart: "" };

/** Reads on the wire: the panel and a tab under it ask for the same lines, and only one read goes out. */
const inFlight = new Set<string>();

/**
 * One store's exception lines: this week and the two weeks before, read together.
 *
 * Read once per store and week and kept in the slice, so switching tabs or
 * coming back to the page doesn't read again. It is loading until the lines for
 * this key are in or the read has failed, never just between the two.
 */
const useLines = (slot: keyof typeof SLOTS, storeId: number, storeNumber: string) => {
  const ctx = useLossPreventionCtx();
  const dispatch = useAppDispatch();
  const { url, token, lpStart, lpEnd, lpBaseStart, lpBaseEnd } = ctx.params;
  const held = slot === "store" ? ctx.storeLines : ctx.counterpartLines;
  const error = slot === "store" ? ctx.storeLinesError : ctx.counterpartLinesError;
  const key = storeId ? storeLinesKey(storeId, storeNumber, lpStart) : "";
  const ready = !!key && held?.key === key;

  useEffect(() => {
    if (!key) return;
    wanted[slot] = key;
    if (ready) return;
    dispatch(SLOTS[slot].fail(null));
    const read = `${slot}|${token}|${key}`;
    if (inFlight.has(read)) return;
    inFlight.add(read);
    Promise.all([
      loadWeekExceptions(url, token, storeId, storeNumber, lpStart, lpEnd),
      loadWeekExceptions(url, token, storeId, storeNumber, lpBaseStart, lpBaseEnd),
    ])
      .then(([week, usual]) => {
        if (wanted[slot] === key) dispatch(SLOTS[slot].keep({ key, week, usual }));
      })
      .catch((err: Error) => {
        if (wanted[slot] === key) dispatch(SLOTS[slot].fail(err.message || "Exceptions could not be read"));
      })
      .finally(() => inFlight.delete(read));
  }, [slot, key, ready, url, token, storeId, storeNumber, lpStart, lpEnd, lpBaseStart, lpBaseEnd, dispatch]);

  return {
    week: ready ? held!.week : NONE,
    usual: ready ? held!.usual : NONE,
    loading: !!key && !ready && !error,
    error: ready ? null : error,
  };
};

/** The open store's exception lines, or those of the store picked in the group view. */
export const useStoreLines = (storeId: number, storeNumber: string) => useLines("store", storeId, storeNumber);

/** The counterpart's exception lines, kept beside the open store's for the comparisons; nothing is read without a counterpart. */
export const useCounterpartLines = () => {
  const { counterpart } = useLossPreventionCtx();
  return useLines("counterpart", counterpart?.storeid ?? 0, counterpart?.storeNumber ?? "");
};
