// Utils
import { shiftDays } from ".";
import { totalsOf } from "./lines";
import { measureOf, pctChange, storeTotalsOf, USUAL_WEEKS } from "./signals";
import { dayOfLine } from "../../../../utils/exceptionLines";

// Interfaces
import type { CashierDetails } from "../../../../interfaces";
import type { DayCardEntry } from "../../../../components-dev/interfaces";
import type { LpMetric } from "../../../../features/dev/devLossPreventionSlice";
import type { ExceptionLine } from "../../../../api/exceptionLines";
import type { BarRow, TotalsRow } from "../interfaces";

/** The seven yyyy-mm-dd days of the week that starts on `start`. */
export const weekDaysOf = (start: string): string[] =>
  Array.from({ length: 7 }, (_, i) => shiftDays(start, i));

/** A week as its label: "11/23 – 11/29/2026". */
export const weekLabelOf = (start: string, end: string): string => {
  const [, sm, sd] = start.split("-").map(Number);
  const [ey, em, ed] = end.split("-").map(Number);
  return `${sm}/${sd} – ${em}/${ed}/${ey}`;
};

/** The days the group's day cards read: this week's seven and the fourteen before. */
export const groupDayList = (start: string): string[] =>
  Array.from({ length: 21 }, (_, i) => shiftDays(start, i - 14));

/** The same weekday in the two weeks before. */
const sameWeekdays = (iso: string) => [shiftDays(iso, -7), shiftDays(iso, -14)];

/** A day's figure for the picked type: dollars or transactions, summed over every store. */
export const dayFigure = (rows: CashierDetails[] | undefined, type: string, metric: LpMetric): number =>
  storeTotalsOf(rows ?? [], type).reduce((s, r) => s + measureOf(r.totals, metric), 0);

/** A weekday's usual: the same weekday in the two weeks before, averaged over the weeks that have any. */
export const usualForDay = (
  byDay: Record<string, CashierDetails[]>,
  iso: string,
  type: string,
  metric: LpMetric,
): number | null => {
  const weeks = sameWeekdays(iso).filter((d) => (byDay[d] ?? []).length > 0);
  if (!weeks.length) return null;
  return weeks.reduce((s, d) => s + dayFigure(byDay[d], type, metric), 0) / weeks.length;
};

/** The group's day cards: each day against the same weekday's usual, and the whole week against its usual. */
export const groupDayCards = (
  byDay: Record<string, CashierDetails[]>,
  start: string,
  type: string,
  metric: LpMetric,
  display: (n: number) => string,
): { days: DayCardEntry[]; weekValue: string; weekDelta: number | null } => {
  const week = weekDaysOf(start);
  const days = week.map((iso) => {
    const now = dayFigure(byDay[iso], type, metric);
    const usual = usualForDay(byDay, iso, type, metric);
    return {
      iso,
      value: display(now),
      delta: usual === null ? null : pctChange(now, usual),
      deltaTitle: usual === null ? "Nothing on this weekday in the two weeks before" : `Usual ${display(usual)}`,
    };
  });
  const weekNow = week.reduce((s, iso) => s + dayFigure(byDay[iso], type, metric), 0);
  const before = groupDayList(start).slice(0, 14);
  const weekUsual = before.reduce((s, iso) => s + dayFigure(byDay[iso], type, metric), 0) / USUAL_WEEKS;
  return { days, weekValue: display(weekNow), weekDelta: pctChange(weekNow, weekUsual) };
};

/**
 * One day's store rows and their usual rows, ready for `gradeRows`.
 *
 * The usual comes from the same weekday in the two weeks before. Where the
 * group has only one of those days on file, it is doubled, so the two-week
 * average `gradeRows` takes is that one day rather than half of it.
 */
export const storeRowsForDay = (
  byDay: Record<string, CashierDetails[]>,
  iso: string,
  type: string,
): { week: TotalsRow[]; before: TotalsRow[] } => {
  const weeks = sameWeekdays(iso).filter((d) => (byDay[d] ?? []).length > 0);
  const factor = weeks.length ? USUAL_WEEKS / weeks.length : 0;
  const before = storeTotalsOf(weeks.flatMap((d) => byDay[d]), type).map((r) => ({
    ...r,
    totals: {
      ...r.totals,
      trans: r.totals.trans * factor,
      lineCount: r.totals.lineCount * factor,
      qty: r.totals.qty * factor,
      amount: r.totals.amount * factor,
    },
  }));
  return { week: storeTotalsOf(byDay[iso] ?? [], type), before };
};

/** A yyyy-mm-dd day's weekday name. */
export const weekdayOf = (iso: string): string => {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString("en-US", { weekday: "long" });
};

/** Each day of the week against the same weekday in the two weeks before. */
export const dayBars = (week: ExceptionLine[], usual: ExceptionLine[], start: string, metric: LpMetric): BarRow[] => {
  const fig = (rows: ExceptionLine[], iso: string) => measureOf(totalsOf(rows.filter((l) => dayOfLine(l) === iso)), metric);
  return weekDaysOf(start).map((iso) => ({
    key: iso,
    label: weekdayOf(iso).slice(0, 3),
    now: fig(week, iso),
    usual: (fig(usual, shiftDays(iso, -7)) + fig(usual, shiftDays(iso, -14))) / USUAL_WEEKS,
  }));
};
