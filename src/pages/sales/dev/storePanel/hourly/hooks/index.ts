// Hooks
import { useEffect, useState } from "react";
import { useSalesCtx } from "../../../hooks";

// Utils
import { matchWeeks, readCounterpartHours } from "../../utils/counterpart";

// Interfaces
import type { HourWeeks } from "../utils";

/**
 * The counterpart store's three weeks of hours, for the store-against-store
 * view: this week, last week and last year, narrowed to the same days as the
 * open store's (or to the one day picked in the strip above).
 *
 * `theirs` is null while they load, and again whenever the store or window
 * changes.
 */
export const useCounterpartHours = (args: {
  compareStoreId: number;
  /** Co-located stores share a storeid, so the rows are narrowed by number
   *  as well. */
  compareStoreNumber: string;
  twStart: string;
  twEnd: string;
  lwStart: string;
  lwEnd: string;
  lyStart: string;
  lyEnd: string;
  lwWeekDates: string[];
  lyWeekDates: string[];
}) => {
  const {
    compareStoreId,
    compareStoreNumber,
    twStart,
    twEnd,
    lwStart,
    lwEnd,
    lyStart,
    lyEnd,
    lwWeekDates,
    lyWeekDates,
  } = args;
  // A day picked in the strip above narrows both sides to that day.
  const { selectedDate, url, token } = useSalesCtx();
  const [theirs, setTheirs] = useState<HourWeeks | null>(null);
  const [failed, setFailed] = useState(false);

  const lwKey = lwWeekDates.join(",");
  const lyKey = lyWeekDates.join(",");

  useEffect(() => {
    let live = true;
    setTheirs(null);
    setFailed(false);

    readCounterpartHours(
      { url, token },
      { storeid: compareStoreId, storeNumber: compareStoreNumber },
      { twStart, twEnd, lwStart, lwEnd, lyStart, lyEnd },
    )
      .then((weeks) => {
        if (live)
          setTheirs(matchWeeks(weeks, selectedDate, { lwWeekDates, lyWeekDates }));
      })
      .catch(() => live && setFailed(true));

    return () => {
      live = false;
    };
  }, [
    url,
    token,
    twStart,
    twEnd,
    lwStart,
    lwEnd,
    lyStart,
    lyEnd,
    compareStoreId,
    compareStoreNumber,
    lwKey,
    lyKey,
    selectedDate,
    lwWeekDates,
    lyWeekDates,
  ]);

  return { theirs, failed };
};
