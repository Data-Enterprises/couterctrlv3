// Utils
import { cashierKeyOf, cashierLabelOf, dayOfLine, laneKeyOf, laneLabel } from "../../../../../utils/exceptionLines";
import { shiftDays } from "../../utils";
import { weekdayOf, weekDaysOf } from "../../utils/days";
import { groupByItem, groupByType, groupLines, totalsOf } from "../../utils/lines";
import { measureOf, metricFor, USUAL_WEEKS } from "../../utils/signals";

// Interfaces
import type { ExceptionLine } from "../../../../../api/exceptionLines";
import type { CtaTone } from "../../../../../components-dev/interfaces";
import type { LpMetric, LpSubject } from "../../../../../features/dev/devLossPreventionSlice";
import type { BreakdownTile, Grade } from "../../interfaces";
import type { BarRow, ItemRow, ShareBar, SlideId } from "../interfaces";

/** A subject's column heading. */
export const SUBJECT_TITLE: Record<LpSubject, string> = { cashier: "Cashier", lane: "Lane", hour: "Hour", type: "Type" };

/** A subject's plural, for counts and links. */
export const SUBJECT_NOUN: Record<LpSubject, string> = { cashier: "cashiers", lane: "lanes", hour: "hours", type: "types" };

/** Each subject's carousel, in Steve's order: Types, By day, By hour, the other subject, Items. An hour has no By hour slide, so it shows both Cashiers and Lanes; a type has no Types slide, so it shows By day, By hour, Cashiers, Lanes and Items. */
export const SLIDES: Record<LpSubject, SlideId[]> = {
  cashier: ["types", "day", "hour", "lanes", "items"],
  lane: ["types", "day", "hour", "cashiers", "items"],
  hour: ["types", "day", "cashiers", "lanes", "items"],
  type: ["day", "hour", "cashiers", "lanes", "items"],
};

/** Each slide's tab name. */
export const SLIDE_LABEL: Record<SlideId, string> = {
  types: "Types",
  day: "By day",
  hour: "By hour",
  lanes: "Lanes",
  cashiers: "Cashiers",
  items: "Items",
};

/** The reason line's colours for a row with no usual week to grade against. */
/** A Types bar's fill by its grade, so the bars agree with the graded rows: red over the threshold, amber for any rise, navy otherwise. */
export const TYPE_BAR_FILL: Record<Grade, string> = {
  critical: "bg-red-500",
  watch: "bg-amber-400",
  healthy: "bg-brand_navy",
  ungraded: "bg-brand_navy",
};

/** A By day or By hour column's fill by its grade: red over the threshold, amber for any rise, pale navy otherwise. */
export const COLUMN_FILL: Record<Grade, string> = {
  critical: "bg-red-500",
  watch: "bg-amber-400",
  healthy: "bg-brand_navy/30",
  ungraded: "bg-brand_navy/30",
};

export const NEUTRAL_TONE: CtaTone = { border: "border-line_field", bg: "bg-fill_soft", hoverBg: "hover:bg-fill_muted", text: "text-content" };

/** How many items the Items slide shows before Show all. */
export const ITEMS_SHOWN = 5;

/** The finding's sentence: what the flagged tiles found, in plain words. */
export const findingSentence = (tiles: BreakdownTile[]): string => {
  const parts = tiles
    .filter((t) => t.fails)
    .map((t) =>
      t.id === "often"
        ? "more often than usual"
        : t.id === "bigger"
          ? "bigger than usual"
          : t.id === "place"
            ? `mostly on ${t.value.replace(/^\d+% on /, "")}`
            : `mostly ${t.value.replace(/^\d+% /, "")}`,
    );
  if (!parts.length) return "In line with its usual week.";
  const text = parts.length > 1 ? `${parts.slice(0, -1).join(", ")} and ${parts[parts.length - 1]}` : parts[0];
  const sentence = `${text.charAt(0).toUpperCase()}${text.slice(1)}`;
  return sentence.endsWith(".") ? sentence : `${sentence}.`;
};

/** The Types slide: each exception type this week against its usual week. */
export const typeBars = (week: ExceptionLine[], usual: ExceptionLine[], metric: LpMetric): BarRow[] => {
  const was = new Map(groupByType(usual).map((g) => [g.key, g.totals]));
  return groupByType(week).map((g) => {
    // A type with no dollars (No Sale) is measured in qty, beside the others' dollars.
    const unit = metricFor(g.key, metric);
    const before = was.get(g.key);
    return {
      key: g.key,
      label: g.key,
      now: measureOf(g.totals, unit),
      usual: before ? measureOf(before, unit) / USUAL_WEEKS : 0,
      ...(unit !== metric ? { unit } : {}),
    };
  });
};

/** The By day slide: each day against the same weekday in the two weeks before. */
export const dayBars = (week: ExceptionLine[], usual: ExceptionLine[], start: string, metric: LpMetric): BarRow[] => {
  const fig = (rows: ExceptionLine[], iso: string) => measureOf(totalsOf(rows.filter((l) => dayOfLine(l) === iso)), metric);
  return weekDaysOf(start).map((iso) => ({
    key: iso,
    label: weekdayOf(iso).slice(0, 3),
    now: fig(week, iso),
    usual: (fig(usual, shiftDays(iso, -7)) + fig(usual, shiftDays(iso, -14))) / USUAL_WEEKS,
  }));
};

/** A share slide: how the lines split by lane or by cashier this week, against the usual weeks. */
export const shareBars = (week: ExceptionLine[], usual: ExceptionLine[], by: "lane" | "cashier"): ShareBar[] => {
  const keyOf = by === "lane" ? laneKeyOf : cashierKeyOf;
  const labelOf = by === "lane" ? (_l: ExceptionLine, k: string) => laneLabel(k) : cashierLabelOf;
  const was = groupLines(usual, keyOf, labelOf);
  const wasTotal = usual.length;
  return groupLines(week, keyOf, labelOf)
    .map((g) => ({
      key: g.key,
      label: g.label,
      share: week.length ? (g.rows.length / week.length) * 100 : 0,
      usualShare: wasTotal ? ((was.find((w) => w.key === g.key)?.rows.length ?? 0) / wasTotal) * 100 : 0,
      trans: g.totals.trans,
      total: g.totals.amount,
    }))
    .sort((a, b) => b.share - a.share);
};

/** The items on the exception lines, biggest dollars first, with their quantity in a usual week. */
export const itemRows = (week: ExceptionLine[], usual: ExceptionLine[]): ItemRow[] => {
  const was = new Map(groupByItem(usual).map((g) => [g.key, g.totals.qty / USUAL_WEEKS]));
  return groupByItem(week).map((g) => ({
    key: g.key,
    label: g.label,
    upc: g.rows[0].product_code?.trim() ?? "",
    type: groupByType(g.rows)[0]?.key ?? "",
    qty: g.totals.qty,
    usualQty: was.get(g.key) ?? 0,
    total: g.totals.amount,
    isNew: !was.has(g.key),
  }));
};
