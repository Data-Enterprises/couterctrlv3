// Utils
import { groupDayList, weekDaysOf } from "../../utils/days";
import { rateOf, salesOver } from "../../utils/rates";
import { measureOf, storeTotalsOf } from "../../utils/signals";

// Interfaces
import type { CashierDetails } from "../../../../../interfaces";
import type { LpMetric, LpStoreSales } from "../../../../../features/dev/devLossPreventionSlice";
import type { Signal } from "../../interfaces";
import type { CompareCol, CompareRow } from "../interfaces";

/** The Compare list's columns, header and rows alike, and the width it scrolls under. */
export const COMPARE_COLS = "minmax(150px,1fr) 100px 110px 100px 64px 128px 120px";
export const COMPARE_MIN = 840;

/** Each store's week totals for the picked type, from the per-day reads, keyed by store. */
const weekByStore = (byDay: Record<string, CashierDetails[]>, days: string[], type: string, metric: LpMetric) =>
  new Map(storeTotalsOf(days.flatMap((d) => byDay[d] ?? []), type).map((r) => [r.key, measureOf(r.totals, metric)]));

/**
 * The Compare tab's rows: the open store, and every other store against it, the store furthest from the open
 * store's drift first (the useful ones to compare against). Rates come from the sales read; the three-week trend
 * from the per-day reads, once they are in.
 */
export const compareRows = (
  rows: Signal[],
  openKey: string,
  metric: LpMetric,
  sales: LpStoreSales | null,
  lpStart: string,
  byDay: Record<string, CashierDetails[]> | null,
  type: string,
): { open: CompareRow | null; others: CompareRow[] } => {
  const weekDays = weekDaysOf(lpStart);
  const days = groupDayList(lpStart);
  const weeks = byDay
    ? [days.slice(0, 7), days.slice(7, 14), days.slice(14)].map((w) => weekByStore(byDay, w, type, metric))
    : null;
  const base = rows.map((r) => ({
    key: r.key,
    label: r.label,
    now: measureOf(r.totals, metric),
    pct: r.pct,
    grade: r.grade,
    rate: rateOf(r.totals, salesOver(sales, r.key, weekDays), metric),
    trend: weeks ? (weeks.map((w) => w.get(r.key) ?? 0) as [number, number, number]) : null,
  }));
  const openBase = base.find((r) => r.key === openKey);
  if (!openBase) return { open: null, others: [] };
  const minus = (a: number | null, b: number | null) => (a === null || b === null ? null : a - b);
  const withGaps = (r: (typeof base)[number]): CompareRow => ({
    ...r,
    gap: minus(openBase.pct, r.pct),
    rateGap: minus(openBase.rate, r.rate),
  });
  const others = base
    .filter((r) => r.key !== openKey)
    .map(withGaps)
    .sort((a, b) => (b.gap ?? -Infinity) - (a.gap ?? -Infinity));
  return { open: withGaps(openBase), others };
};

/** The value a Compare column sorts on. */
export const compareSortValue = (row: CompareRow, col: CompareCol): number | null =>
  col === "now"
    ? row.now
    : col === "pct"
      ? row.pct
      : col === "rate"
        ? row.rate
        : col === "trend"
          ? (row.trend?.[2] ?? null)
          : col === "gap"
            ? row.gap
            : row.rateGap;
