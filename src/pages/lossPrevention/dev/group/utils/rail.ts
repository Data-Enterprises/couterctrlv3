// Utils
import { dayOfLine, laneKeyOf, laneLabel } from "../../../../../utils/exceptionLines";
import { formatMeasure, shiftDays, signedMeasure } from "../../utils";
import { weekDaysOf } from "../../utils/days";
import { groupBySubject, groupByType, groupLines, totalsOf } from "../../utils/lines";
import { measureOf, pctChange, USUAL_WEEKS } from "../../utils/signals";

// Interfaces
import type { ExceptionLine } from "../../../../../api/exceptionLines";
import type { LpMetric } from "../../../../../features/dev/devLossPreventionSlice";
import type { RailAnswer } from "../interfaces";

/** Some lines' figure in the picked metric. */
const figure = (rows: ExceptionLine[], metric: LpMetric) => measureOf(totalsOf(rows), metric);

/** A yyyy-mm-dd day's weekday name. */
export const weekdayOf = (iso: string): string => {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString("en-US", { weekday: "long" });
};

/**
 * Is this new? Last week against the week before it: if last week was already
 * up by more than the threshold, the rise has been running.
 */
export const isThisNew = (
  usualRows: ExceptionLine[],
  weekStart: string,
  metric: LpMetric,
  threshold: number,
): RailAnswer => {
  if (!usualRows.length) return { answer: "Nothing in the two weeks before", sub: "No usual week to compare" };
  const lastWeekStart = shiftDays(weekStart, -7);
  const last = figure(usualRows.filter((l) => dayOfLine(l) >= lastWeekStart), metric);
  const before = figure(usualRows.filter((l) => dayOfLine(l) < lastWeekStart), metric);
  const lastPct = pctChange(last, before);
  const running = lastPct === null ? last > 0 : lastPct > threshold;
  return {
    answer: running ? "No, last week was already up" : "Yes, last week was at its usual",
    sub: `Last week ${formatMeasure(last, metric)} | two weeks ago ${formatMeasure(before, metric)}`,
  };
};

/** When did it happen? The day furthest over the same weekday in the two weeks before. */
export const whenDidItHappen = (
  weekRows: ExceptionLine[],
  usualRows: ExceptionLine[],
  weekStart: string,
  metric: LpMetric,
): RailAnswer => {
  const onDay = (rows: ExceptionLine[], iso: string) => rows.filter((l) => dayOfLine(l) === iso);
  const diffs = weekDaysOf(weekStart).map((iso) => {
    const usual = (figure(onDay(usualRows, shiftDays(iso, -7)), metric) + figure(onDay(usualRows, shiftDays(iso, -14)), metric)) / USUAL_WEEKS;
    return { iso, diff: figure(onDay(weekRows, iso), metric) - usual };
  });
  const over = diffs.filter((d) => d.diff > 0);
  const worst = [...over].sort((a, b) => b.diff - a.diff)[0];
  if (!worst) return { answer: "Level across the week", sub: "No single day carries it" };
  return { answer: `Mostly ${weekdayOf(worst.iso)}, ${signedMeasure(worst.diff, metric)}`, sub: `${over.length} of 7 days over usual` };
};

/** Which exceptions? The types furthest over their usual week. */
export const whichExceptions = (weekRows: ExceptionLine[], usualRows: ExceptionLine[], metric: LpMetric): RailAnswer => {
  const usualByType = new Map(groupByType(usualRows).map((g) => [g.key, measureOf(g.totals, metric) / USUAL_WEEKS]));
  const moves = groupByType(weekRows)
    .map((g) => ({ type: g.key, diff: measureOf(g.totals, metric) - (usualByType.get(g.key) ?? 0) }))
    .filter((m) => m.diff > 0)
    .sort((a, b) => b.diff - a.diff);
  if (!moves.length) return { answer: "No type is over its usual", sub: "Every type at or under its usual week" };
  return {
    answer: `${moves[0].type}, ${signedMeasure(moves[0].diff, metric)}`,
    sub: moves.length > 1 ? moves.slice(1, 3).map((m) => `${m.type} ${signedMeasure(m.diff, metric)}`).join(" | ") : "The only type over its usual",
  };
};

/** Who rang it? The cashier with the biggest part of this week, and the lane they rang most of it on. */
export const whoRangIt = (weekRows: ExceptionLine[], metric: LpMetric): RailAnswer => {
  const total = figure(weekRows, metric);
  const top = groupBySubject(weekRows, "cashier").sort((a, b) => measureOf(b.totals, metric) - measureOf(a.totals, metric))[0];
  if (!top || !total) return { answer: "No cashier recorded", sub: "The register sent no cashier" };
  const lane = groupLines(top.rows, laneKeyOf, (_l, k) => laneLabel(k)).sort((a, b) => b.totals.lineCount - a.totals.lineCount)[0];
  return {
    answer: `${top.label}, ${Math.round((measureOf(top.totals, metric) / total) * 100)}% of the week`,
    sub: lane ? `Mostly on ${lane.label}` : "No lane recorded",
  };
};
