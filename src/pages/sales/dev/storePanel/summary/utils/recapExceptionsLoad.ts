// API
import { getCashierDetails } from "../../../../../../api/lossPrevention";

// Utils
import { EXCEPTION_TYPES, NO_EXCEPTIONS, dayExceptions } from "./recapExceptions";

// Interfaces
import type { DayExceptionsResp, RecapExceptions } from "../interfaces/index";

/** The summary's answer for a day with nothing in it. */
const isEmptyAnswer = (j: DayExceptionsResp) =>
  j.error !== 0 && /no records/i.test(j.msg ?? "");

/** One day's exceptions for one store. A day with none is NO_EXCEPTIONS;
 *  any other error rejects, so a failed read never passes for a clean day. */
const loadDay = async (
  url: string,
  token: string,
  storeId: number,
  date: string,
): Promise<RecapExceptions> => {
  const r = await getCashierDetails(
    url,
    token,
    date,
    date,
    0,
    storeId,
    1,
    EXCEPTION_TYPES,
  );
  const j: DayExceptionsResp = r.data;
  if (isEmptyAnswer(j)) return NO_EXCEPTIONS;
  if (j.error !== 0) throw new Error(j.msg || "Exceptions could not be read");
  return dayExceptions(j.sales ?? [], j.transaction_count ?? 0);
};

/**
 * A week's exceptions for one store, by day, from Loss Prevention's summary.
 *
 * The summary answers for its whole window, so each day is its own read, all
 * sent together. It totals by store, so the locations of a store that shares
 * one storeid read the same figures.
 */
export const loadWeekExceptions = async (
  url: string,
  token: string,
  storeId: number,
  dates: string[],
): Promise<Record<string, RecapExceptions>> => {
  const days = await Promise.all(
    dates.map((date) => loadDay(url, token, storeId, date)),
  );
  return Object.fromEntries(dates.map((date, i) => [date, days[i]]));
};
