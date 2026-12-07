// Utils
import { shiftIsoDay } from "../../../../utils/dates";

// Interfaces
import type { CompSearch, CompWeeks } from "../../../../interfaces/itemComps";
import type { CompPeriods, DayRange } from "../interfaces";

/** `count` whole weeks, the last one ending on `weekEnding`, oldest first. */
const weeksEnding = (weekEnding: string, count: number): DayRange[] =>
  Array.from({ length: count }, (_, i) => {
    const end = shiftIsoDay(weekEnding, -7 * (count - 1 - i));
    return { start: shiftIsoDay(end, -6), end };
  });

/** The weeks behind every comparison. Last year is 52 weeks back, so each week keeps its weekdays. */
export const compPeriods = (weekEnding: string, weeks: CompWeeks): CompPeriods => ({
  now: weeksEnding(weekEnding, weeks),
  prior: weeksEnding(shiftIsoDay(weekEnding, -7 * weeks), weeks),
  ly: weeksEnding(shiftIsoDay(weekEnding, -364), weeks),
});

/** A period's first and last day. */
export const spanOf = (weeks: DayRange[]): DayRange => ({ start: weeks[0].start, end: weeks[weeks.length - 1].end });

/** "2026-12-05" as "12/05". */
const monthDay = (iso: string) => `${iso.slice(5, 7)}/${iso.slice(8, 10)}`;

/** "11/08 - 12/05". */
export const rangeLabel = ({ start, end }: DayRange) => `${monthDay(start)} - ${monthDay(end)}`;

/** The store or group and weeks a search ran on, to tell when its units and carts are from somewhere else. */
export const searchScope = (s: CompSearch, weeks: CompWeeks) =>
  `${s.name} | ${weeks} weeks to ${monthDay(s.weekEnding)}/${s.weekEnding.slice(0, 4)}`;

export const WEEK_CHOICES: { value: CompWeeks; label: string }[] = [
  { value: 4, label: "4 wks" },
  { value: 6, label: "6 wks" },
];
