// Hooks
import { useEffect, useMemo, useRef, useState } from "react";
import { useAppDispatch } from "../../../../../hooks";
import { useLossPreventionCtx } from "../../hooks";
import { storeLinesKey, useCounterpartLines, useStoreLines } from "../../hooks/lines";
import { useStoreSignals } from "../../hooks/totals";

// Redux
import { setHistoryError, setHistoryLines, setLoadingHistory, setPaidOuts, type LpPaidOut } from "../../../../../features/dev/devLossPreventionSlice";

// Utils
import { loadWeekExceptions } from "../../../../../utils/exceptionLinesLoad";
import { exceptionRowsOf, totalsOf } from "../../utils/lines";
import { formatRate, RATE_LABEL, rateOf, weekSalesOf } from "../../utils/rates";
import { metricFor, storeKeyOf, storeTotalsOf } from "../../utils/signals";
import { historyWindow, sideOf } from "../utils/data";
import { loadPaidOuts } from "../utils/paidOuts";
import { NOTEBOOK_EXIT_MS } from "../utils";

// Interfaces
import type { ExceptionLine } from "../../../../../api/exceptionLines";
import type { InvestigationData } from "../interfaces";

const NONE: LpPaidOut[] = [];
const NO_LINES: ExceptionLine[] = [];

/**
 * One store's paid outs for the searched week, read once and kept in the slice by store and week. A failed read
 * leaves the list empty, so money after a void reads as refunds only rather than failing the notebook.
 */
export const usePaidOuts = (storeId: number, storeNumber: string) => {
  const ctx = useLossPreventionCtx();
  const dispatch = useAppDispatch();
  const { url, token, lpStart, lpEnd } = ctx.params;
  const key = storeId ? storeLinesKey(storeId, storeNumber, lpStart) : "";
  const have = !!key && key in ctx.paidOuts;
  const sent = useRef("");
  const [loading, setLoading] = useState<boolean>(false);

  useEffect(() => {
    if (!key || have || sent.current === key) return;
    sent.current = key;
    setLoading(true);
    loadPaidOuts(url, token, storeId, lpStart, lpEnd)
      .then((rows) => dispatch(setPaidOuts({ key, rows })))
      .catch(() => dispatch(setPaidOuts({ key, rows: [] })))
      .finally(() => setLoading(false));
  }, [key, have, url, token, storeId, lpStart, lpEnd, dispatch]);

  return { rows: have ? ctx.paidOuts[key] : NONE, loading: !have && (loading || !!key) };
};

/** The open store's exception lines for the five weeks before its usual two, for a cashier's last eight weeks; read only while asked for. */
export const useHistoryLines = (enabled: boolean) => {
  const ctx = useLossPreventionCtx();
  const dispatch = useAppDispatch();
  const { url, token, lpStart, lpBaseStart } = ctx.params;
  const { selectedStoreId: storeId, selectedStoreNumber: storeNumber } = ctx;
  const key = enabled && storeId ? storeLinesKey(storeId, storeNumber, lpStart) : "";
  const cached = ctx.historyLines?.key ?? "";
  const sent = useRef("");

  useEffect(() => {
    if (!key || cached === key || sent.current === key) return;
    sent.current = key;
    const w = historyWindow(lpBaseStart);
    dispatch(setLoadingHistory(true));
    dispatch(setHistoryError(null));
    loadWeekExceptions(url, token, storeId, storeNumber, w.start, w.end)
      .then((lines) => sent.current === key && dispatch(setHistoryLines({ key, lines })))
      .catch((err: Error) => sent.current === key && dispatch(setHistoryError(err.message || "Earlier weeks could not be read")))
      .finally(() => sent.current === key && dispatch(setLoadingHistory(false)));
  }, [key, cached, url, token, storeId, storeNumber, lpBaseStart, dispatch]);

  return { lines: key && cached === key ? ctx.historyLines!.lines : NO_LINES, loading: ctx.loadingHistory, error: ctx.historyError };
};

/**
 * Everything the open investigation reads: the open store's events of the type and, for a store investigation, the
 * counterpart's; each store's paid outs; for a cashier investigation, the store's earlier weeks.
 */
export const useInvestigation = () => {
  const ctx = useLossPreventionCtx();
  const target = ctx.investigation;
  const { rows } = useStoreSignals();
  const lines = useStoreLines(ctx.selectedStoreId, ctx.selectedStoreNumber);
  const cpLines = useCounterpartLines();
  const isStore = target?.kind === "store";
  const cp = isStore ? ctx.counterpart : null;
  const minePaid = usePaidOuts(ctx.selectedStoreId, ctx.selectedStoreNumber);
  const theirsPaid = usePaidOuts(cp?.storeid ?? 0, cp?.storeNumber ?? "");
  const history = useHistoryLines(target?.kind === "cashier");
  const mineName = rows.find((r) => r.key === storeKeyOf({ storeid: ctx.selectedStoreId, store_number: ctx.selectedStoreNumber }))?.label ?? "";
  const type = target?.type ?? "";
  const metric = metricFor(type, "amount");

  const data = useMemo<InvestigationData | null>(() => {
    if (!target) return null;
    const mine = sideOf(ctx.selectedStoreId, mineName, lines.week, lines.usual, minePaid.rows, type);
    const theirs = cp ? sideOf(cp.storeid, cp.storeName, cpLines.week, cpLines.usual, theirsPaid.rows, type) : null;
    return { type, metric, mine, theirs: theirs ?? mine, weekStart: ctx.params.lpStart, usualStart: ctx.params.lpBaseStart };
  }, [target, type, metric, ctx.selectedStoreId, mineName, lines.week, lines.usual, minePaid.rows, cp, cpLines.week, cpLines.usual, theirsPaid.rows, ctx.params.lpStart, ctx.params.lpBaseStart]);

  const loading = lines.loading || (isStore && cpLines.loading);
  return {
    target,
    data,
    history: history.lines,
    loading,
    error: lines.error ?? (isStore ? cpLines.error : null),
    waiting: { paidOuts: minePaid.loading || (isStore && theirsPaid.loading), history: target?.kind === "cashier" && history.loading, historyError: history.error },
  };
};

/**
 * What the store Summary needs from outside the lines: the Types figure for the open store and type, so the lines can
 * be checked against it, and both stores' rates on their sales.
 */
export const useStoreInputs = () => {
  const ctx = useLossPreventionCtx();
  const target = ctx.investigation;
  const lines = useStoreLines(ctx.selectedStoreId, ctx.selectedStoreNumber);
  const cpLines = useCounterpartLines();
  const type = target?.type ?? "";
  const metric = metricFor(type, "amount");
  const cp = ctx.counterpart;
  return useMemo(() => {
    const mineKey = storeKeyOf({ storeid: ctx.selectedStoreId, store_number: ctx.selectedStoreNumber });
    const row = ctx.typeTotals ? storeTotalsOf(ctx.typeTotals.week, type).find((r) => r.key === mineKey) : undefined;
    const sizeOf = (t: { trans: number; amount: number }) => (metric === "qty" ? t.trans : t.amount);
    const reported = row ? sizeOf(row.totals) : null;
    const rate = (storeKey: string, l: ExceptionLine[]) => rateOf(totalsOf(exceptionRowsOf(l, type)), weekSalesOf(ctx.storeSales, storeKey, ctx.params.lpStart).week, metric);
    return {
      reported,
      read: sizeOf(totalsOf(exceptionRowsOf(lines.week, type))),
      rateMine: rate(mineKey, lines.week),
      rateTheirs: cp ? rate(`${cp.storeid}|${cp.storeNumber}`, cpLines.week) : null,
      rateText: (r: number | null) => formatRate(r, metric),
      rateLabel: RATE_LABEL[metric] === "% of sales" ? "of sales" : "",
    };
  }, [ctx.selectedStoreId, ctx.selectedStoreNumber, ctx.typeTotals, ctx.storeSales, ctx.params.lpStart, type, metric, cp, lines.week, cpLines.week]);
};

/**
 * Leaving a notebook takes as long as it looks like it takes: it plays its exit, then closes. Escape leaves too, from
 * anywhere on the page, unless `escapeFirst` handles it (an open receipt closes before the notebook does).
 */
export const useNotebookExit = (onClose: () => void, escapeFirst?: () => boolean) => {
  const [leaving, setLeaving] = useState<boolean>(false);
  const close = () => {
    if (leaving) return;
    setLeaving(true);
    window.setTimeout(onClose, NOTEBOOK_EXIT_MS);
  };
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (escapeFirst?.()) return;
      close();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  });
  return { leaving, close };
};
