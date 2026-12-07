// Utils
import { weekdayOf, weekLabelOf } from "./days";
import { typeLabel } from "./lines";

// Interfaces
import type { CsvTable, Grade, ItemRow } from "../interfaces";

/** A file name part with only letters, digits and dashes. */
export const fileSafe = (s: string): string => s.replace(/[^A-Za-z0-9]+/g, "-").replace(/^-|-$/g, "");

/** The line every export that names people closes on: what the data can and cannot say. */
export const DISCLAIMER = "These are patterns in the register data to look into. They show what, where and when, never why or who is responsible.";

/** A grade's name in a file. */
export const GRADE_NAME: Record<Grade, string> = {
  critical: "Critical",
  watch: "Watch",
  healthy: "OK",
  ungraded: "No usual week",
};

/** A figure in a file: a plain number to two places, or blank when there is none. */
export const fig = (n: number | null | undefined): number | string =>
  n === null || n === undefined ? "" : Number(n.toFixed(2));

/** What a file covers, in words: the type, then the week or the picked day. */
export const scopeText = (type: string, start: string, end: string, day: string | null): string =>
  `${typeLabel(type)} | ${day ? `${weekdayOf(day)} ${day}` : weekLabelOf(start, end)}`;

/** A file's name: who it is for, the type, the week's end or the day, and what is in it. */
export const csvName = (who: string, type: string, when: string, what: string): string =>
  `loss-prevention_${[who, typeLabel(type), when, what].map(fileSafe).join("_")}.csv`;

/** The items on the exceptions, as the Items list shows them. */
export const itemsTable = (items: ItemRow[]): CsvTable => ({
  head: ["Item", "UPC", "Type", "Qty", "Usual qty", "Amount", "New this week"],
  rows: items.map((i) => [i.label, i.upc, i.type, fig(i.qty), fig(i.usualQty), fig(i.total), i.isNew ? "Yes" : ""]),
});

/** A set with one entry flipped, for a checkbox list. */
export const flipped = <T>(set: Set<T>, entry: T): Set<T> => {
  const next = new Set(set);
  if (!next.delete(entry)) next.add(entry);
  return next;
};
