// Utils
import { sumOf } from "./events";
import { AHEAD_PTS, daysFrom, hourText, hoursText, pctOf, weekdayText } from ".";

// Interfaces
import type { LpEvent, LpWindow } from "../interfaces";

/** A slice of a store's events by some key, with its size in the picked measure and its share of the whole. */
export interface ShareSlice {
  key: string;
  label: string;
  events: LpEvent[];
  size: number;
  share: number;
}

/** Events split by a key, biggest first, each with its share in percent. */
export const slicesOf = (
  events: LpEvent[],
  keyOf: (e: LpEvent) => string,
  labelOf: (e: LpEvent, key: string) => string,
  metric: "amount" | "qty",
): ShareSlice[] => {
  const total = sumOf(events, metric);
  const by = new Map<string, LpEvent[]>();
  events.forEach((e) => by.set(keyOf(e), [...(by.get(keyOf(e)) ?? []), e]));
  return [...by.entries()]
    .map(([key, list]) => ({ key, label: labelOf(list[0], key), events: list, size: sumOf(list, metric), share: pctOf(sumOf(list, metric), total) }))
    .sort((a, b) => b.size - a.size);
};

/** The time-of-day bands the Where step reads, as [from, to) hours. */
export const BANDS: [number, number][] = [
  [0, 11],
  [11, 14],
  [14, 16],
  [16, 18],
  [18, 20],
  [20, 24],
];

/** A band's label: "Before 11 am", "6 pm – 8 pm", "8 pm on". */
export const bandLabel = ([from, to]: [number, number]): string =>
  from === 0 ? `Before ${hourText(to)}` : to === 24 ? `${hourText(from)} on` : hoursText(from, to);

/** The band an event falls in, by index; -1 with no time. */
export const bandOf = (e: LpEvent): number => (e.hour === null ? -1 : BANDS.findIndex(([f, t]) => e.hour! >= f && e.hour! < t));

/** Each band's share of the events, in percent, in band order. */
export const bandShares = (events: LpEvent[], metric: "amount" | "qty"): number[] => {
  const total = sumOf(events, metric);
  return BANDS.map((_b, i) => pctOf(sumOf(events.filter((e) => bandOf(e) === i), metric), total));
};

/** Each weekday's share of the events, Monday first as the week runs from its start. */
export const dayShares = (events: LpEvent[], weekStart: string, metric: "amount" | "qty"): number[] => {
  const total = sumOf(events, metric);
  return daysFrom(weekStart).map((d) => pctOf(sumOf(events.filter((e) => weekdayText(e.day) === weekdayText(d)), metric), total));
};

/**
 * The run of neighbouring slots where this store is furthest ahead of the other: the slots each ahead by at least a
 * few points, joined where they touch, and the run with the most points ahead. Null where none is ahead.
 */
export const aheadRun = (mine: number[], theirs: number[]): { from: number; to: number; mine: number; theirs: number } | null => {
  let best: { from: number; to: number; mine: number; theirs: number; lead: number } | null = null;
  let i = 0;
  while (i < mine.length) {
    if (mine[i] - theirs[i] < AHEAD_PTS) {
      i++;
      continue;
    }
    let j = i;
    let m = 0;
    let t = 0;
    while (j < mine.length && mine[j] - theirs[j] >= AHEAD_PTS) {
      m += mine[j];
      t += theirs[j];
      j++;
    }
    if (!best || m - t > best.lead) best = { from: i, to: j, mine: m, theirs: t, lead: m - t };
    i = j;
  }
  return best ? { from: best.from, to: best.to, mine: best.mine, theirs: best.theirs } : null;
};

/** The two biggest slices' share together, and the rest. */
export const topTwo = (slices: ShareSlice[]) => ({
  first: slices[0]?.share ?? 0,
  second: slices[1]?.share ?? 0,
  both: (slices[0]?.share ?? 0) + (slices[1]?.share ?? 0),
});

/** Events in one window's hours on the same day at any lane: the other store has its own lanes. */
export const inWindowHours = (events: LpEvent[], w: Pick<LpWindow, "day" | "from" | "to">): LpEvent[] =>
  events.filter((e) => e.day === w.day && e.hour !== null && e.hour >= w.from && e.hour < w.to);

/** The usual weeks one at a time: the first week before this one, then the second, as event lists. */
export const usualWeeks = (usual: LpEvent[], usualStart: string): [LpEvent[], LpEvent[]] => {
  const first = new Set(daysFrom(usualStart));
  return [usual.filter((e) => first.has(e.day)), usual.filter((e) => !first.has(e.day))];
};
