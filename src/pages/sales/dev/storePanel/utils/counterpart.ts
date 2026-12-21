// API
import { getHourly } from "../../../../../api/sales";
import { getSubDeptDailySales } from "../../../../../api/salesReads";

// Utils
import { sameWeekDayLastYear } from "../../../../../utils";
import { shiftIso } from "../../../../../utils/grading";
import { scopeToStoreNumber } from "../../../../../utils/storeIdentity";

// Interfaces
import type { HourlySale, SubSale } from "../../../../../interfaces";
import type { MatchedDates, OtherStore, Weeks, WeekSpans } from "../interfaces";

/** Which store's weeks a cached read holds. */
export const counterpartKey = (store: OtherStore, w: WeekSpans) =>
  [
    store.storeid,
    store.storeNumber,
    w.twStart,
    w.twEnd,
    w.lwStart,
    w.lwEnd,
    w.lyStart,
    w.lyEnd,
  ].join("|");

/** One store's three weeks from a read that answers one span. A 200 carrying
 *  `error` has no rows; with `strict` it throws instead. */
const readWeeks = async <T extends { store_number: string }>(
  ask: (
    from: string,
    to: string,
  ) => Promise<{ data: { error: number; msg?: string; subs?: T[] } }>,
  storeNumber: string,
  w: WeekSpans,
  strict: boolean,
): Promise<Weeks<T>> => {
  const [tw, lw, ly] = (
    await Promise.all([
      ask(w.twStart, w.twEnd),
      ask(w.lwStart, w.lwEnd),
      ask(w.lyStart, w.lyEnd),
    ])
  ).map(({ data }) => {
    if (data.error === 0)
      return scopeToStoreNumber(data.subs ?? [], storeNumber);
    if (strict) throw new Error(data.msg ?? "Could not read the other store");
    return [];
  });
  return { tw, lw, ly };
};

/** The other store's three whole weeks of sub departments. */
export const readCounterpartSubs = (
  at: { url: string; token: string; apiEnv: Parameters<typeof getSubDeptDailySales>[2] },
  store: OtherStore,
  w: WeekSpans,
  strict = false,
): Promise<Weeks<SubSale>> =>
  readWeeks<SubSale>(
    (from, to) =>
      getSubDeptDailySales(at.url, at.token, at.apiEnv, from, to, 0, store.storeid),
    store.storeNumber,
    w,
    strict,
  );

/** The other store's three whole weeks of hours. */
export const readCounterpartHours = (
  at: { url: string; token: string },
  store: OtherStore,
  w: WeekSpans,
  strict = false,
): Promise<Weeks<HourlySale>> =>
  readWeeks<HourlySale>(
    (from, to) => getHourly(at.url, at.token, from, to, 0, store.storeid, 1),
    store.storeNumber,
    w,
    strict,
  );

const day = (saleDate: string) => saleDate.split("T")[0];

/** The other store's weeks narrowed exactly as the open store's are: to the
 *  days that match this week's, or to the one day picked. */
export const matchWeeks = <T extends { sale_date: string }>(
  weeks: Weeks<T>,
  selectedDate: string | null,
  { lwWeekDates, lyWeekDates }: MatchedDates,
): Weeks<T> => {
  const keep = (rows: T[], dates: string[]) => {
    const wanted = new Set(dates);
    return rows.filter((r) => wanted.has(day(r.sale_date)));
  };
  return selectedDate
    ? {
        tw: keep(weeks.tw, [selectedDate]),
        lw: keep(weeks.lw, [shiftIso(selectedDate, -7)]),
        ly: keep(weeks.ly, [sameWeekDayLastYear(selectedDate).date]),
      }
    : {
        tw: weeks.tw,
        lw: keep(weeks.lw, lwWeekDates),
        ly: keep(weeks.ly, lyWeekDates),
      };
};
