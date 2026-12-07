// API
import {
  getExceptionLines,
  type ExceptionLine,
  type ExceptionLinesResp,
} from "../api/exceptionLines";

// Utils
import { fetchAllPages } from "./paging";
import { scopeToStoreNumber } from "./storeIdentity";

/** The endpoint's answer for a window with nothing in it. */
const isEmptyAnswer = (j: ExceptionLinesResp) =>
  j.error !== 0 && /no records/i.test(j.msg ?? "");

/**
 * A week's exception lines for one store location, every page.
 *
 * One read for the week rather than one per day: the lines are small and the
 * week is what the tab opens on. Page 1 says how many pages there are and the
 * rest go out together. "No records returned" is an empty week; any other
 * error rejects, on any page, so a failed read never passes for a clean week
 * and part of a week is never graded as the whole of it.
 */
export const loadWeekExceptions = async (
  url: string,
  token: string,
  storeId: number,
  storeNumber: string,
  startDate: string,
  endDate: string,
): Promise<ExceptionLine[]> => {
  const first = await getExceptionLines(
    url,
    token,
    storeId,
    startDate,
    endDate,
    1,
  );
  const j: ExceptionLinesResp = first.data;
  if (isEmptyAnswer(j)) return [];
  if (j.error !== 0) throw new Error(j.msg || "Exceptions could not be read");
  const lines = await fetchAllPages(
    j,
    [...(j.transactions ?? [])],
    async (page) => {
      const r = await getExceptionLines(
        url,
        token,
        storeId,
        startDate,
        endDate,
        page,
      );
      const rest: ExceptionLinesResp = r.data;
      if (rest.error !== 0)
        throw new Error(rest.msg || "Exceptions could not be read");
      return rest.transactions ?? [];
    },
  );
  return scopeToStoreNumber(lines, storeNumber);
};
