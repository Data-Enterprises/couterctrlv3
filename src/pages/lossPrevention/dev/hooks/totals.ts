// Hooks
import { useEffect, useMemo, useRef, useState } from "react";
import { useAppDispatch } from "../../../../hooks";
import { useLastValidThreshold } from "../../../../hooks/useLastValidThreshold";
import { useToast } from "../../../../components/toasts/hooks/useToast";
import { useLossPreventionCtx } from ".";

// Redux
import {
  setGroupDays,
  setLoadingGroupDays,
  setLoadingTypeTotals,
  setTypeTotals,
} from "../../../../features/dev/devLossPreventionSlice";

// API
import { getCashierDetails } from "../../../../api/lossPrevention";

// Utils
import { reasonOf } from "../../../../utils/serverError";
import { groupDayList } from "../utils/days";
import { exceptionTypesOf } from "../utils/lines";
import { gradeRows, LP_DEFAULT_THRESHOLD, nameStores, storeTotalsOf } from "../utils/signals";

// Interfaces
import type { CashierDetails } from "../../../../interfaces";

/** The cache key for one search: the store or group and the week it ends. */
export const searchKeyOf = (p: { useGroups: number; searchValue: number; lpStart: string }) =>
  `${p.useGroups}|${p.searchValue}|${p.lpStart}`;

/** A window's per-store, per-type rows; "No records" is an empty window, any other error rejects. */
const readTotals = async (
  p: { url: string; token: string; useGroups: number; searchValue: number; singleStore: number },
  start: string,
  end: string,
  types: string[],
): Promise<CashierDetails[]> => {
  const resp = await getCashierDetails(p.url, p.token, start, end, p.useGroups, p.searchValue, p.singleStore, types);
  const j = resp.data;
  if (j.error === 0) return j.sales ?? [];
  if (/no records/i.test(j.msg ?? "")) return [];
  throw new Error(j.msg || "Exception totals could not be read");
};

/**
 * Every store's totals for every exception type, this week and the two weeks
 * before. Read once per search; the type picker then filters them.
 */
export const useTypeTotals = () => {
  const ctx = useLossPreventionCtx();
  const dispatch = useAppDispatch();
  const toast = useToast();
  const { params } = ctx;
  const types = useMemo(() => exceptionTypesOf(ctx.saleTypes), [ctx.saleTypes]);
  const key = ctx.searchedScope && types.length ? searchKeyOf(params) : "";
  const cached = ctx.typeTotals?.key ?? "";
  const latest = useRef("");

  useEffect(() => {
    if (!key || cached === key) return;
    latest.current = key;
    dispatch(setLoadingTypeTotals(true));
    Promise.all([
      readTotals(params, params.lpStart, params.lpEnd, types),
      readTotals(params, params.lpBaseStart, params.lpBaseEnd, types),
    ])
      .then(([week, usual]) => {
        if (latest.current === key) dispatch(setTypeTotals({ key, week, usual }));
      })
      .catch((err) => {
        if (latest.current === key) toast.error(reasonOf(err));
      })
      .finally(() => {
        if (latest.current === key) dispatch(setLoadingTypeTotals(false));
      });
    // params is rebuilt every render; key carries everything it holds that matters.
  }, [key, cached, types, dispatch]);
};

/**
 * Each day's totals for the group's day cards: the week's seven days and the
 * fourteen before, read together and once per search. Only read while the
 * group view is on screen. Returns whether the read for this search failed.
 */
export const useGroupDays = (enabled: boolean) => {
  const ctx = useLossPreventionCtx();
  const dispatch = useAppDispatch();
  const toast = useToast();
  const { params } = ctx;
  const types = useMemo(() => exceptionTypesOf(ctx.saleTypes), [ctx.saleTypes]);
  const key = enabled && ctx.searchedScope && types.length ? searchKeyOf(params) : "";
  const cached = ctx.groupDays?.key ?? "";
  const latest = useRef("");
  const [failedKey, setFailedKey] = useState<string>("");

  useEffect(() => {
    if (!key || cached === key) return;
    latest.current = key;
    dispatch(setLoadingGroupDays(true));
    const days = groupDayList(params.lpStart);
    Promise.all(days.map((d) => readTotals(params, d, d, types)))
      .then((rows) => {
        if (latest.current !== key) return;
        const byDay: Record<string, CashierDetails[]> = {};
        days.forEach((d, i) => (byDay[d] = rows[i]));
        dispatch(setGroupDays({ key, byDay }));
      })
      .catch((err) => {
        if (latest.current !== key) return;
        setFailedKey(key);
        toast.error(reasonOf(err));
      })
      .finally(() => {
        if (latest.current === key) dispatch(setLoadingGroupDays(false));
      });
    // params is rebuilt every render; key carries everything it holds that matters.
  }, [key, cached, types, dispatch]);

  return !!key && failedKey === key && cached !== key;
};

/** The store list graded on the picked type, metric and threshold, worst first. */
export const useStoreSignals = () => {
  const ctx = useLossPreventionCtx();
  const threshold = useLastValidThreshold(ctx.threshold, LP_DEFAULT_THRESHOLD);
  const { typeTotals, typeFilter, metric, assignedStores } = ctx;
  const rows = useMemo(
    () =>
      typeTotals
        ? nameStores(
            gradeRows(storeTotalsOf(typeTotals.week, typeFilter), storeTotalsOf(typeTotals.usual, typeFilter), metric, threshold),
            assignedStores,
          )
        : [],
    [typeTotals, typeFilter, metric, threshold, assignedStores],
  );
  return { rows, threshold };
};
