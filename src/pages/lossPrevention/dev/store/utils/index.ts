// Utils
import { formatCurrency2 } from "../../../../../utils";
import { dayOfLine } from "../../../../../utils/exceptionLines";
import { formatPct } from "../../../../../utils/severity";
import { formatMeasure, shiftDays } from "../../utils";
import { weekDaysOf } from "../../utils/days";
import { totalsOf, usualOf } from "../../utils/lines";
import { gradeOf, measureOf, pctChange, USUAL_WEEKS } from "../../utils/signals";

// Interfaces
import type { ExceptionLine } from "../../../../../api/exceptionLines";
import type { DayCardEntry } from "../../../../../components-dev/interfaces";
import type { LpMetric, LpStoreTab } from "../../../../../features/dev/devLossPreventionSlice";
import type { LineTotals, Signal } from "../../interfaces";
import type { KpiCell } from "../interfaces";

/** The store panel's tabs, in order. */
export const TAB_ORDER: LpStoreTab[] = ["summary", "cashiers", "lanes", "hours", "transactions"];

/** Each tab's name. */
export const TAB_LABEL: Record<LpStoreTab, string> = {
  summary: "Summary",
  cashiers: "Cashiers",
  lanes: "Lanes",
  hours: "Hours",
  transactions: "Transactions",
};

/** One KPI cell: a value against its usual, graded on the threshold. */
const cell = (label: string, now: number, usual: number | null, show: (n: number) => string, threshold: number): KpiCell => {
  const pct = usual === null ? null : pctChange(now, usual);
  return {
    label,
    sub: usual === null ? "no usual week" : `usual ${show(usual)}`,
    value: show(now),
    tag: pct === null ? "—" : formatPct(pct),
    grade: gradeOf(pct, threshold),
  };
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
        label: "Share of group",
        sub: `usual ${share.usual.toFixed(1)}%`,
        value: `${share.now.toFixed(1)}%`,
        tag: `${share.now - share.usual >= 0 ? "+" : "−"}${Math.abs(share.now - share.usual).toFixed(1)} pts`,
        grade: gradeOf(share.usual > 0 ? ((share.now - share.usual) / share.usual) * 100 : null, threshold),
      }
    : cell("Lines", now.lineCount, was?.lineCount ?? null, (n) => String(Math.round(n)), threshold);
  return [
    cell("Exceptions", measureOf(now, metric), was ? measureOf(was, metric) : null, (n) => formatMeasure(n, metric), threshold),
    cell("Transactions", now.trans, was?.trans ?? null, (n) => String(Math.round(n)), threshold),
    cell("Avg ticket", now.avgTicket, was?.avgTicket ?? null, formatCurrency2, threshold),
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
