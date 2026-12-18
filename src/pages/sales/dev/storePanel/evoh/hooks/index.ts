// Hooks
import { useCallback, useEffect, useRef, useState } from "react";
import { useAppDispatch, useAppSelector } from "../../../../../../hooks";
import { useSalesCtx } from "../../../hooks";
import { useWeekWindow } from "../../hooks";
import { useWeekItems } from "../../hooks/useWeekItems";

// Redux
import { rememberEvoh } from "../../../../../../features/dev/devSalesCacheSlice";

// Utils
import { evohRow, weekItems } from "../utils";
import { fetchMovements } from "../../utils/movement";

// Interfaces
import type { PopupReadStatus } from "../../../interfaces";
import type { EvohReading, EvohRow } from "../interfaces";

/** Store-weeks being read right now, so leaving the tab and coming back (or
 *  exporting meanwhile) waits on the same read and hears how far it is.
 *  Emptied as each one lands. */
const inFlight = new Map<string, EvohReading>();

/**
 * The open store's EVOH rows for the searched week: `read` answers from the
 * cache, joins a read already out, or makes one.
 *
 * The items are the week's, a day at a time (Summary's, where it has read
 * them); their last 14 days of receivers and sales follow. `onStep` is told how
 * many reads have landed, out of `steps`. Any read failing rejects the whole, so a
 * total is never made from part of the data.
 */
export const useEvohReader = () => {
  const dispatch = useAppDispatch();
  const { url, token, selection } = useSalesCtx();
  const { twEnd, twRealDates } = useWeekWindow();
  const storeid = selection?.storeId ?? 0;
  const storeNumber = selection?.storeNumber ?? "";
  const shared = (selection?.storeNumbersForId.length ?? 0) > 1;
  const key = `${storeid}__${storeNumber}__${twEnd}`;
  const rows = useAppSelector((s) => s.dev.salesCache.evoh[key]);
  const readDays = useWeekItems(storeid, storeNumber);

  const read = useCallback(
    (onStep?: (done: number) => void): Promise<EvohRow[]> => {
      if (rows) return Promise.resolve(rows);
      const out = inFlight.get(key);
      if (out) {
        if (onStep) {
          out.tell.add(onStep);
          onStep(out.done());
        }
        return out.rows;
      }
      const tell = new Set(onStep ? [onStep] : []);
      let done = 0;
      const landed = () => {
        done += 1;
        tell.forEach((say) => say(done));
      };
      const load = async () => {
        const days = await Promise.all(
          twRealDates.map(async (date) => {
            const [day] = await readDays([date]);
            if (day.failed) throw new Error(`Could not load the items sold on ${date}`);
            landed();
            return day;
          }),
        );
        const items = weekItems(days);
        const moved = await fetchMovements(
          { url, token, storeid, end: twEnd },
          items.map((i) => i.code),
          shared ? storeNumber : null,
          landed,
        );
        const value = items.map((i) => evohRow(i, moved.get(i.code)));
        dispatch(rememberEvoh({ key, value }));
        return value;
      };
      const reading = load().finally(() => inFlight.delete(key));
      inFlight.set(key, { rows: reading, done: () => done, tell });
      return reading;
    },
    [rows, key, twRealDates, readDays, url, token, storeid, storeNumber, shared, twEnd, dispatch],
  );

  return { key, rows, read, steps: twRealDates.length + 2 };
};

/** What is open, or what last was, so a slide-out keeps it while it slides away. */
export const useLastOpen = <T>(open: T | null): T | null => {
  const [held, setHeld] = useState<T | null>(open);
  if (open !== null && open !== held) setHeld(open);
  return open ?? held;
};

/** The EVOH tab's read: the rows, or how far along they are. `retry` tries a
 *  failed one again. */
export const useEvohWeek = () => {
  const { key, rows, read, steps } = useEvohReader();
  const [step, setStep] = useState(0);
  const [failedKey, setFailedKey] = useState<string | null>(null);
  const readRef = useRef(read);
  readRef.current = read;
  const have = rows !== undefined;
  const failed = failedKey === key;

  useEffect(() => {
    if (have || failed) return;
    let live = true;
    setStep(0);
    readRef
      .current((done) => {
        if (live) setStep(done);
      })
      .catch(() => {
        if (live) setFailedKey(key);
      });
    return () => {
      live = false;
    };
  }, [key, have, failed]);

  const status: PopupReadStatus = have ? "ready" : failed ? "error" : "loading";
  return { status, rows: rows ?? [], step, steps, retry: () => setFailedKey(null) };
};
