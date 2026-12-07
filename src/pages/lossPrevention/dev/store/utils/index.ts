// Utils
import { formatCurrency2 } from "../../../../../utils";
import { dayOfLine } from "../../../../../utils/exceptionLines";
import { arrowTag, formatMeasure, kpiCell, kpiMeasure, shiftDays } from "../../utils";
import { weekDaysOf } from "../../utils/days";
import { totalsOf, usualOf } from "../../utils/lines";
import { gradeOf, measureOf, pctChange, USUAL_WEEKS } from "../../utils/signals";

// Interfaces
import type { ExceptionLine } from "../../../../../api/exceptionLines";
import type { DayCardEntry } from "../../../../../components-dev/interfaces";
import type { LpMetric, LpStoreTab } from "../../../../../features/dev/devLossPreventionSlice";
import type { KpiCell, LineTotals, Signal } from "../../interfaces";

/** The store panel's tabs, in order. */
export const TAB_ORDER: LpStoreTab[] = ["summary", "types", "compare", "cashiers", "lanes", "hours", "transactions"];

/** The tabs that compare two stores; while a counterpart is chosen they are the only tabs shown. */
export const COMPARE_TABS: LpStoreTab[] = ["types", "compare", "hours"];

/** Each tab's name. */
export const TAB_LABEL: Record<LpStoreTab, string> = {
  summary: "Summary",
  types: "Types",
  compare: "Compare",
  cashiers: "Cashiers",
  lanes: "Lanes",
  hours: "Hourly",
  transactions: "Transactions",
};

/**
 * The store's KPI strip: its exceptions, transactions and average transaction
 * against the usual week, and its share of the group's exceptions against the
 * share it usually takes (lines on a single-store search, which has no group).
 */
export const storeKpis = (
  week: ExceptionLine[],
  usual: ExceptionLine[],
  usualWeeks: number,
  metric: LpMetric,
  threshold: number,
  share: { now: number; usual: number } | null,
): KpiCell[] => {
  const now = totalsOf(week);
  const was: LineTotals | null = usual.length ? usualOf(totalsOf(usual), usualWeeks) : null;
  const shareCell: KpiCell = share
    ? {
        label: "Group share",
        value: `${share.now.toFixed(1)}%`,
        usual: `${share.usual.toFixed(1)}%`,
        tag: arrowTag(share.now - share.usual, " pts", 1),
        grade: gradeOf(share.usual > 0 ? ((share.now - share.usual) / share.usual) * 100 : null, threshold),
      }
    : kpiCell("Qty", now.qty, was?.qty ?? null, (n) => String(Math.round(n)), threshold);
  return [
    kpiCell("Exceptions", measureOf(now, metric), was ? measureOf(was, metric) : null, (n) => kpiMeasure(n, metric), threshold),
    kpiCell("Transactions", now.trans, was?.trans ?? null, (n) => String(Math.round(n)), threshold),
    kpiCell("Avg ticket", now.avgTicket, was?.avgTicket ?? null, formatCurrency2, threshold),
    shareCell,
  ];
};

/** The store's share of the group's exceptions this week and usually, from the graded store list; null on a single store. */
export const groupShareOf = (rows: Signal[], key: string, metric: LpMetric): { now: number; usual: number } | null => {
  if (rows.length < 2) return null;
  const me = rows.find((r) => r.key === key);
  if (!me) return null;
  const sumNow = rows.reduce((s, r) => s + measureOf(r.totals, metric), 0);
  const sumUsual = rows.reduce((s, r) => s + (r.usual ? measureOf(r.usual, metric) : 0), 0);
  return {
    now: sumNow ? (measureOf(me.totals, metric) / sumNow) * 100 : 0,
    usual: sumUsual && me.usual ? (measureOf(me.usual, metric) / sumUsual) * 100 : 0,
  };
};

/** The store's day cards: each day against the same weekday's usual, and the week against the usual week. */
export const storeDayCards = (
  week: ExceptionLine[],
  usual: ExceptionLine[],
  start: string,
  metric: LpMetric,
): { days: DayCardEntry[]; weekValue: string; weekDelta: number | null } => {
  const fig = (rows: ExceptionLine[]) => measureOf(totalsOf(rows), metric);
  const on = (rows: ExceptionLine[], iso: string) => rows.filter((l) => dayOfLine(l) === iso);
  const days = weekDaysOf(start).map((iso) => {
    const refs = [shiftDays(iso, -7), shiftDays(iso, -14)].map((d) => on(usual, d)).filter((r) => r.length);
    const ref = refs.length ? refs.reduce((s, r) => s + fig(r), 0) / refs.length : null;
    const now = fig(on(week, iso));
    return {
      iso,
      value: formatMeasure(now, metric),
      delta: ref === null ? null : pctChange(now, ref),
      deltaTitle: ref === null ? "Nothing on this weekday in the two weeks before" : `Usual ${formatMeasure(ref, metric)}`,
    };
  });
  const weekNow = fig(week);
  return { days, weekValue: formatMeasure(weekNow, metric), weekDelta: usual.length ? pctChange(weekNow, fig(usual) / USUAL_WEEKS) : null };
};
