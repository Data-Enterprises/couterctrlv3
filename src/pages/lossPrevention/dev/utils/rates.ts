// Utils
import { kpiCell } from ".";
import { groupDayList, weekDaysOf } from "./days";
import { USUAL_WEEKS } from "./signals";

// Interfaces
import type { LpMetric, LpStoreSales } from "../../../../features/dev/devLossPreventionSlice";
import type { KpiCell, LineTotals, SalesTotals } from "../interfaces";

/** What a rate is called beside its figure: exception dollars against net sales, or units against units sold. */
export const RATE_LABEL: Record<LpMetric, string> = { amount: "% of sales", qty: "per 1k sold" };

/** One store's sales over the given days. */
export const salesOver = (sales: LpStoreSales | null, storeKey: string, days: string[]): SalesTotals => {
  const byDay = sales?.byStore[storeKey] ?? {};
  return days.reduce<SalesTotals>(
    (t, d) => ({ net: t.net + (byDay[d]?.net ?? 0), qty: t.qty + (byDay[d]?.qty ?? 0) }),
    { net: 0, qty: 0 },
  );
};

/** A usual week's sales from the two weeks before. */
export const usualSales = (s: SalesTotals): SalesTotals => ({ net: s.net / USUAL_WEEKS, qty: s.qty / USUAL_WEEKS });

/**
 * The exception rate: dollars as a percent of net sales on Amount, units per 1,000 units sold on Qty.
 * Null with no sales to measure against.
 */
export const rateOf = (t: LineTotals, s: SalesTotals, metric: LpMetric): number | null => {
  if (metric === "amount") return s.net > 0 ? (t.amount / s.net) * 100 : null;
  return s.qty > 0 ? (t.qty / s.qty) * 1000 : null;
};

/** A rate as it reads: "1.18%" or "4.2 per 1k". */
export const formatRate = (rate: number | null, metric: LpMetric): string => {
  if (rate === null) return "—";
  return metric === "amount" ? `${rate.toFixed(2)}%` : `${rate.toFixed(1)} per 1k`;
};

/** The sales read's rows grouped by store and day. */
export const groupSales = (
  rows: { storeid: number; store_number?: string | null; sale_date: string; net_sales: number; qty?: number | null }[],
): LpStoreSales["byStore"] => {
  const out: LpStoreSales["byStore"] = {};
  rows.forEach((r) => {
    const key = `${r.storeid}|${r.store_number ?? ""}`;
    const day = String(r.sale_date).slice(0, 10);
    const cell = (out[key] ??= {});
    const was = cell[day] ?? { net: 0, qty: 0 };
    cell[day] = { net: was.net + (r.net_sales ?? 0), qty: was.qty + (r.qty ?? 0) };
  });
  return out;
};

/** The rate as a KPI cell against its usual, graded like the others; a dash with no sales to measure against. */
export const rateKpiCell = (now: number | null, usual: number | null, metric: LpMetric, threshold: number): KpiCell =>
  now === null
    ? { label: RATE_LABEL[metric], value: "—", usual: null, tag: "—", grade: "ungraded" }
    : kpiCell(RATE_LABEL[metric], now, usual, (n) => formatRate(n, metric), threshold);

/** One store's sales for the searched week and its usual week, what its week's rates are measured against. */
export const weekSalesOf = (sales: LpStoreSales | null, storeKey: string, lpStart: string) => ({
  week: salesOver(sales, storeKey, weekDaysOf(lpStart)),
  usual: usualSales(salesOver(sales, storeKey, groupDayList(lpStart).slice(0, 14))),
});
