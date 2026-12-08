// Interfaces
import type { Side } from "../../../../components-dev/compare/interfaces";
import type {
  CompMetric,
  CompRow,
  CompWeek,
} from "../../../../interfaces/itemComps";
import type {
  Bucket,
  ByPeriod,
  CompItem,
  CompPeriods,
  CompReport,
  DayRange,
  LoadState,
  PairCodes,
  Period,
  SideSums,
  StoreSums,
  Sum,
  WeekLoad,
  WeekPair,
  WeekSums,
} from "../interfaces";

type Weeks = Record<string, CompWeek>;

const PERIODS: Period[] = ["now", "prior"];

const noSum = (): Sum => ({ sales: 0, units: 0, costed: 0, cogs: 0 });
const noSides = (): SideSums => ({ A: noSum(), B: noSum() });
const byPeriod = <T>(make: () => T): ByPeriod<T> => ({
  now: make(),
  prior: make(),
});

const addTo = (sum: Sum, r: CompRow) => {
  sum.sales += r.sales;
  sum.units += r.units;
  sum.costed += r.costed;
  sum.cogs += r.cogs;
};

/** The list an item counts for. Weeks can hold items from a list that has since been swapped out. */
export const sideOf = (codes: PairCodes, code: string): Side | null =>
  codes.A.has(code) ? "A" : codes.B.has(code) ? "B" : null;

/** A report over one store, or over every store when `store` is null. */
export const buildReport = (
  weeks: Weeks,
  periods: CompPeriods,
  codes: PairCodes,
  names: Record<string, string>,
  store: string | null,
): CompReport => {
  const lists = byPeriod(noSides);
  const items = new Map<string, CompItem>();
  const perWeek = byPeriod<WeekSums[]>(() => []);

  for (const period of PERIODS) {
    for (const days of periods[period]) {
      const week = noSides();
      perWeek[period].push({ days, sums: week });
      for (const r of weeks[days.end]?.rows ?? []) {
        const side = sideOf(codes, r.code);
        if (!side || (store && r.store !== store)) continue;
        let item = items.get(r.code);
        if (!item)
          items.set(
            r.code,
            (item = {
              code: r.code,
              name: names[r.code] ?? r.code,
              side,
              sums: byPeriod(noSum),
            }),
          );
        addTo(lists[period][side], r);
        addTo(week[side], r);
        addTo(item.sums[period], r);
      }
    }
  }
  return { lists, weeks: perWeek, items: [...items.values()] };
};

/** Every store that sold either list in either period. */
export const buildStores = (
  weeks: Weeks,
  periods: CompPeriods,
  codes: PairCodes,
): StoreSums[] => {
  const stores = new Map<string, StoreSums>();
  for (const period of PERIODS) {
    for (const days of periods[period]) {
      for (const r of weeks[days.end]?.rows ?? []) {
        const side = sideOf(codes, r.code);
        if (!side) continue;
        let s = stores.get(r.store);
        if (!s)
          stores.set(r.store, (s = { key: r.store, lists: byPeriod(noSides) }));
        addTo(s.lists[period][side], r);
      }
    }
  }
  return [...stores.values()];
};

/** Stores added together: the group, whichever store is picked. */
export const addUp = (stores: StoreSums[]): ByPeriod<SideSums> => {
  const total = byPeriod(noSides);
  for (const { lists } of stores)
    for (const period of PERIODS)
      for (const side of ["A", "B"] as const) {
        const to = total[period][side];
        const from = lists[period][side];
        to.sales += from.sales;
        to.units += from.units;
        to.costed += from.costed;
        to.cogs += from.cogs;
      }
  return total;
};

/** The codes a week still has to be asked for. */
export const missingCodes = (
  weeks: Weeks,
  days: DayRange,
  codes: string[],
): string[] => {
  const held = weeks[days.end];
  if (!held) return codes;
  const have = new Set(held.codes);
  return codes.filter((c) => !have.has(c));
};

/** How far the load has got. A period is in only with every one of its weeks, so part of one never reads as all of it. */
export const weekLoad = (
  weeks: Weeks,
  failed: string[],
  periods: CompPeriods,
  codes: string[],
): WeekLoad => {
  let held = 0;
  let total = 0;
  const stateOf = (period: Period): LoadState => {
    const left = periods[period].filter(
      (days) => missingCodes(weeks, days, codes).length,
    );
    total += periods[period].length;
    held += periods[period].length - left.length;
    return !left.length
      ? "in"
      : left.some((days) => failed.includes(days.end))
        ? "failed"
        : "loading";
  };
  return {
    state: { now: stateOf("now"), prior: stateOf("prior") },
    held,
    total,
  };
};

/** A total on the figure being shown. */
export const valueOf = (sum: Sum, metric: CompMetric) =>
  metric === "qty" ? sum.units : sum.sales;

/** Some weeks on the figure being shown, as the week chart draws them. */
export const weekPairs = (weeks: WeekSums[], metric: CompMetric): WeekPair[] =>
  weeks.map(({ days, sums }) => ({
    days,
    values: { A: valueOf(sums.A, metric), B: valueOf(sums.B, metric) },
  }));

/** Both lists' total on the figure being shown. */
export const bothOf = (sides: SideSums, metric: CompMetric) =>
  valueOf(sides.A, metric) + valueOf(sides.B, metric);

/** Change in percent, or null with nothing to compare against. */
export const changePct = (now: number, then: number) =>
  then > 0 ? ((now - then) / then) * 100 : null;

/** Change in points, or null when either side of it is missing. */
export const changePts = (now: number | null, then: number | null) =>
  now === null || then === null ? null : now - then;

/** List A's share of the two, 0 to 100. Null when only one of them sold. */
export const shareOfA = (sides: SideSums, metric: CompMetric) => {
  const a = valueOf(sides.A, metric);
  const b = valueOf(sides.B, metric);
  return a > 0 && b > 0 ? (a / (a + b)) * 100 : null;
};

/** Margin on the sales that have a cost, 0 to 100, or null when none do. */
export const marginOf = (sum: Pick<Sum, "costed" | "cogs">) =>
  sum.costed > 0 ? ((sum.costed - sum.cogs) / sum.costed) * 100 : null;

/** Whether there was anything to count. A return counts. */
export const sold = (sum: Sum) => sum.sales !== 0 || sum.units !== 0;

/** Sold in both periods: more or less, or neither when they are the same to the cent. Only now: new. Only before: stopped. */
export const bucketOf = (
  { sums }: CompItem,
  metric: CompMetric,
): Bucket | null => {
  if (sold(sums.now) && sold(sums.prior)) {
    const change = Math.round(
      (valueOf(sums.now, metric) - valueOf(sums.prior, metric)) * 100,
    );
    return change ? (change > 0 ? "more" : "less") : null;
  }
  if (sold(sums.now)) return "new";
  return sold(sums.prior) ? "stopped" : null;
};

/** A bucket's items from both lists, biggest change first. */
export const bucketItems = (
  items: CompItem[],
  bucket: Bucket,
  metric: CompMetric,
): CompItem[] => {
  const size = (i: CompItem) =>
    Math.abs(valueOf(i.sums.now, metric) - valueOf(i.sums.prior, metric));
  return items
    .filter((i) => bucketOf(i, metric) === bucket)
    .sort((a, b) => size(b) - size(a));
};
