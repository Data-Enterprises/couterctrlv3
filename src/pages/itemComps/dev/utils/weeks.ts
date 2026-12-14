// Utils
import { shiftIsoDay } from "../../../../utils/dates";

// Interfaces
import type { CompSearch } from "../../../../interfaces/itemComps";
import type { CompPeriods, DayRange } from "../interfaces";

/** How many weeks the report covers, and how many before them it compares with. */
export const WEEKS = 4;

/** The end of a sentence about what a search found. */
export const SOLD_HERE = `sold here in these ${WEEKS * 2} weeks`;

/** The report's number of whole weeks, the last one ending on `weekEnding`, oldest first. */
const weeksEnding = (weekEnding: string): DayRange[] =>
  Array.from({ length: WEEKS }, (_, i) => {
    const end = shiftIsoDay(weekEnding, -7 * (WEEKS - 1 - i));
    return { start: shiftIsoDay(end, -6), end };
  });

/** The weeks behind every comparison: the report's own, and the same number before them. */
export const compPeriods = (weekEnding: string): CompPeriods => ({
  now: weeksEnding(weekEnding),
  prior: weeksEnding(shiftIsoDay(weekEnding, -7 * WEEKS)),
});

/** A period's first and last day. */
export const spanOf = (weeks: DayRange[]): DayRange => ({
  start: weeks[0].start,
  end: weeks[weeks.length - 1].end,
});

/** "2026-12-05" as "12/05". */
const monthDay = (iso: string) => `${iso.slice(5, 7)}/${iso.slice(8, 10)}`;

/** "11/08 - 12/05". */
export const rangeLabel = ({ start, end }: DayRange) =>
  `${monthDay(start)} - ${monthDay(end)}`;

/** The store or group and weeks a search ran on, to tell when its units and carts are from somewhere else. */
export const searchScope = (s: CompSearch) =>
  `${s.name} | ${WEEKS} weeks to ${monthDay(s.weekEnding)}/${s.weekEnding.slice(0, 4)}`;
