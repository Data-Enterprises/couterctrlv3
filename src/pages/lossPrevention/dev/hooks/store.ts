// Hooks
import { useMemo } from "react";
import { useAppDispatch } from "../../../../hooks";
import { useLossPreventionCtx } from ".";
import { useStoreLines } from "./lines";
import { useStoreSignals } from "./totals";

// Redux
import {
  resetStorePicks,
  setSelectedStoreId,
  setSelectedStoreNumber,
} from "../../../../features/dev/devLossPreventionSlice";

// Utils
import { dayOfLine } from "../../../../utils/exceptionLines";
import { shiftDays } from "../utils";
import { exceptionRowsOf } from "../utils/lines";
import { storeKeyOf, storeOfKey } from "../utils/signals";

// Interfaces
import type { Signal } from "../interfaces";

/**
 * The open store: its graded row, its exception lines for the picked type, and
 * the lines the tabs read. With a day picked, the tabs read that day against
 * the same weekday in the two weeks before.
 */
export const useOpenStore = () => {
  const ctx = useLossPreventionCtx();
  const { rows, threshold } = useStoreSignals();
  const { selectedStoreId, selectedStoreNumber, typeFilter, pickedDay } = ctx;
  const key = selectedStoreId ? storeKeyOf({ storeid: selectedStoreId, store_number: selectedStoreNumber }) : "";
  const signal = rows.find((r) => r.key === key) ?? null;
  const lines = useStoreLines(selectedStoreId, selectedStoreNumber);

  const week = useMemo(() => exceptionRowsOf(lines.week, typeFilter), [lines.week, typeFilter]);
  const usual = useMemo(() => exceptionRowsOf(lines.usual, typeFilter), [lines.usual, typeFilter]);
  const scopedWeek = useMemo(() => (pickedDay ? week.filter((l) => dayOfLine(l) === pickedDay) : week), [week, pickedDay]);
  const scopedUsual = useMemo(() => {
    if (!pickedDay) return usual;
    const same = new Set([shiftDays(pickedDay, -7), shiftDays(pickedDay, -14)]);
    return usual.filter((l) => same.has(dayOfLine(l)));
  }, [usual, pickedDay]);

  return {
    key,
    signal,
    rows,
    week,
    usual,
    scopedWeek,
    scopedUsual,
    threshold,
    metric: ctx.metric,
    loading: lines.loading,
    error: lines.error,
  };
};

/** Opening a store from the list or the group view; clicking the open store again closes it. */
export const useStorePicker = () => {
  const ctx = useLossPreventionCtx();
  const dispatch = useAppDispatch();
  return (row: Signal) => {
    const { storeid, store_number } = storeOfKey(row.key);
    if (ctx.selectedStoreId === storeid && ctx.selectedStoreNumber === store_number) {
      dispatch(setSelectedStoreId(0));
      dispatch(setSelectedStoreNumber(""));
      return;
    }
    dispatch(resetStorePicks());
    dispatch(setSelectedStoreId(storeid));
    dispatch(setSelectedStoreNumber(store_number));
  };
};
