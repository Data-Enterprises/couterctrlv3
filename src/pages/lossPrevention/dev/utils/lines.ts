// Utils
import {
  cashierKeyOf,
  cashierLabelOf,
  dayOfLine,
  hourOfLine,
  hourRangeLabel,
  isExceptionLine,
  laneKeyOf,
  laneLabel,
  NOT_EXCEPTIONS,
} from "../../../../utils/exceptionLines";

// Interfaces
import type { ExceptionLine } from "../../../../api/exceptionLines";
import type { SaleType } from "../../../../interfaces";
import type { LineGroup, LineTotals } from "../interfaces";
import type { LpSubject } from "../../../../features/dev/devLossPreventionSlice";

/** The type picker's value for every exception type at once. */
export const ALL_TYPES = "all";

/** A type as a crumb in the notebook's bar: "Voided", "All exceptions". */
export const typeLabel = (type: string): string => (type === ALL_TYPES ? "All exceptions" : type);

/** The exception types a search found, sorted, without tenders and notes: the type picker's choices. */
export const exceptionTypesOf = (saleTypes: SaleType[]): string[] =>
  [...new Set(saleTypes.map((t) => t.sale_type))].filter((t) => !NOT_EXCEPTIONS.has(t)).sort();

/** The lines a figure counts: exceptions only, and only the picked type unless it is "all". */
export const exceptionRowsOf = (lines: ExceptionLine[], type: string): ExceptionLine[] =>
  lines.filter((l) => isExceptionLine(l) && (type === ALL_TYPES || l.sale_type === type));

/**
 * A set of lines added up.
 *
 * Dollars are each type's signed sum taken as a size, then added, as the store
 * list adds the per-type totals: refunds arrive negative and voids positive, so
 * one signed sum across types would let a refund cancel a void. Within a type the
 * lines are summed first, because a void that reverses a coupon carries both signs.
 */
export const totalsOf = (rows: ExceptionLine[]): LineTotals => {
  const trans = new Set(rows.map((r) => r.sale_id)).size;
  const byType = new Map<string, number>();
  rows.forEach((r) => byType.set(r.sale_type, (byType.get(r.sale_type) ?? 0) + (r.total_sales ?? 0)));
  const amount = [...byType.values()].reduce((s, v) => s + Math.abs(v), 0);
  return {
    trans,
    lineCount: rows.length,
    qty: rows.reduce((s, r) => s + Math.abs(r.qty ?? 0), 0),
    amount,
    avgTicket: trans ? amount / trans : 0,
  };
};

/** A usual week from the weeks before: counts and dollars divided by the weeks; the average transaction is kept as it is. */
export const usualOf = (totals: LineTotals, weeks: number): LineTotals => ({
  trans: totals.trans / weeks,
  lineCount: totals.lineCount / weeks,
  qty: totals.qty / weeks,
  amount: totals.amount / weeks,
  avgTicket: totals.avgTicket,
});

/** Lines grouped by a key, each group with its label and totals, biggest dollars first. */
export const groupLines = (
  rows: ExceptionLine[],
  keyOf: (l: ExceptionLine) => string,
  labelOf: (l: ExceptionLine, key: string) => string,
): LineGroup[] => {
  const byKey = new Map<string, ExceptionLine[]>();
  rows.forEach((r) => {
    const k = keyOf(r);
    byKey.set(k, [...(byKey.get(k) ?? []), r]);
  });
  return [...byKey.entries()]
    .map(([key, group]) => ({ key, label: labelOf(group[0], key), totals: totalsOf(group), rows: group }))
    .sort((a, b) => b.totals.amount - a.totals.amount);
};

/** The key a line has for a subject: a cashier's number, a lane's terminal, the hour, or the exception type. */
export const subjectKeyOf = (subject: LpSubject, l: ExceptionLine): string => {
  if (subject === "type") return l.sale_type;
  if (subject === "cashier") return cashierKeyOf(l);
  if (subject === "lane") return laneKeyOf(l);
  const h = hourOfLine(l);
  return h === null ? "" : String(h);
};

/** A subject key as its label: the cashier's name, "Lane 4", "5 pm – 6 pm" or the type. */
export const subjectLabelOf = (subject: LpSubject, l: ExceptionLine, key: string): string => {
  if (subject === "type") return key;
  if (subject === "cashier") return cashierLabelOf(l);
  if (subject === "lane") return laneLabel(key);
  return key === "" ? "No time" : hourRangeLabel(Number(key));
};

/** Lines grouped by cashier, lane, hour or exception type. */
export const groupBySubject = (rows: ExceptionLine[], subject: LpSubject): LineGroup[] =>
  groupLines(
    rows,
    (l) => subjectKeyOf(subject, l),
    (l, key) => subjectLabelOf(subject, l, key),
  );

/** Lines grouped by day (yyyy-mm-dd), in date order. */
export const groupByDay = (rows: ExceptionLine[]): LineGroup[] =>
  groupLines(rows, dayOfLine, (_l, key) => key).sort((a, b) => a.key.localeCompare(b.key));

/** Lines grouped by exception type, biggest dollars first. */
export const groupByType = (rows: ExceptionLine[]): LineGroup[] =>
  groupLines(rows, (l) => l.sale_type, (_l, key) => key);

/** Lines grouped by item: the UPC, or the description when a line has no UPC. */
export const groupByItem = (rows: ExceptionLine[]): LineGroup[] =>
  groupLines(
    rows,
    (l) => l.product_code?.trim() || `desc:${l.product_description ?? ""}`,
    (l) => l.product_description?.trim() || l.product_code?.trim() || "No description",
  );
