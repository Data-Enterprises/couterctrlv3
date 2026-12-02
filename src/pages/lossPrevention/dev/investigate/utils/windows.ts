// Utils
import { sumOf } from "./events";
import { MIN_WINDOW } from ".";

// Interfaces
import type { LpEvent, LpWindow } from "../interfaces";

/**
 * Stretches worth pulling on tape: on each day and lane, the runs of neighbouring hours with an event in each,
 * biggest first, holding at least a few receipts. Hours with no time are left out.
 */
export const windowsOf = (events: LpEvent[], metric: "amount" | "qty", limit = 4): LpWindow[] => {
  const by = new Map<string, LpEvent[]>();
  events.forEach((e) => {
    if (e.hour === null) return;
    const k = `${e.day}|${e.lane}`;
    by.set(k, [...(by.get(k) ?? []), e]);
  });
  const out: LpWindow[] = [];
  by.forEach((list, k) => {
    const [day, lane] = k.split("|");
    const hours = [...new Set(list.map((e) => e.hour!))].sort((a, b) => a - b);
    let i = 0;
    while (i < hours.length) {
      let j = i;
      while (j + 1 < hours.length && hours[j + 1] === hours[j] + 1) j++;
      const from = hours[i];
      const to = hours[j] + 1;
      const inRun = list.filter((e) => e.hour! >= from && e.hour! < to);
      if (inRun.length >= MIN_WINDOW) out.push({ key: `${day}|${lane}|${from}`, day, lane, from, to, events: inRun, amount: sumOf(inRun, metric) });
      i = j + 1;
    }
  });
  return out.sort((a, b) => b.amount - a.amount).slice(0, limit);
};

/** The events inside any of the windows. */
export const inAnyWindow = (events: LpEvent[], windows: LpWindow[]): Set<string> => {
  const ids = new Set<string>();
  windows.forEach((w) => w.events.forEach((e) => ids.add(e.saleId)));
  return new Set(events.filter((e) => ids.has(e.saleId)).map((e) => e.saleId));
};
