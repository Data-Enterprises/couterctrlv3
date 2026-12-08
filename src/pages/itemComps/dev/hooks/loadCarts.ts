// Hooks
import { useEffect } from "react";
import { useItemCompsCtx } from ".";
import { useCartLoad, usePairKey, useTooManyCodes } from "./carts";
import { usePairCodes, usePeriods, useWeekLoad } from "./report";

// Redux
import {
  addAlongWeek,
  addCartWeek,
  failAlongWeek,
  failCartWeek,
  matchCarts,
  startAlongWeeks,
  startCartWeeks,
} from "../../../../features/dev/devItemCompsSlice";

// API
import { getBasketComparison, getBoughtWith } from "../../../../api/baskets";

// Utils
import { createRequestQueue } from "../../../../utils/requestQueue";
import { alongParts, basketSearch, cartParts } from "../utils/carts";
import { listPrices } from "../utils/prices";

// Interfaces
import type { Period } from "../interfaces";

/** Two at a time each, the most the server was timed with beside Vendors' two. Only one of the three runs at once. */
const queues = {
  now: createRequestQueue({ concurrency: 2 }),
  prior: createRequestQueue({ concurrency: 2 }),
  along: createRequestQueue({ concurrency: 2 }),
};

/** Reads one period's carts a week to a call, newest first. Its item sales hold the regular prices that tell a deal from the rest. */
const useLoadPeriod = (period: Period, ready: boolean) => {
  const { dispatch, url, token, searched, cartTry } = useItemCompsCtx();
  const codes = usePairCodes();
  const days = usePeriods()[period];

  useEffect(() => {
    if (!searched || !ready) return;
    // Read fresh: other lists have just emptied it.
    const { cartWeeks, weekRows } = dispatch(
      (_, getState) => getState().dev.itemComps,
    );
    const wanted = days.filter((d) => !cartWeeks[d.end]).reverse();
    if (!wanted.length) return;
    const queue = queues[period];
    queue.startRun();
    dispatch(startCartWeeks(wanted.map((d) => d.end)));
    const regular_prices = listPrices(
      days.flatMap((d) => weekRows[d.end]?.rows ?? []),
      codes,
    );
    for (const week of wanted)
      queue
        .enqueue(week.end, async (signal) => {
          const { data } = await getBasketComparison(
            url,
            token,
            { ...basketSearch(searched, week, codes), regular_prices },
            signal,
          );
          if (data.error || !data.stores)
            throw new Error(data.msg ?? "The baskets didn't load");
          return cartParts(data.stores);
        })
        .then((parts) => {
          if (parts) dispatch(addCartWeek({ end: week.end, parts }));
        })
        .catch(() => dispatch(failCartWeek(week.end)));
    return () => queue.abortAll();
  }, [dispatch, url, token, searched, codes, days, period, ready, cartTry]);
};

/** Reads what else was in the carts, the report's weeks and then the ones before, for the weeks whose carts are in. */
const useLoadAlong = (ready: boolean) => {
  const { dispatch, url, token, searched, cartTry } = useItemCompsCtx();
  const codes = usePairCodes();
  const { now, prior } = usePeriods();

  useEffect(() => {
    if (!searched || !ready) return;
    const { cartWeeks, alongWeeks } = dispatch(
      (_, getState) => getState().dev.itemComps,
    );
    const queue = queues.along;
    queue.startRun();
    dispatch(startAlongWeeks());
    for (const week of [...prior, ...now].reverse()) {
      if (!cartWeeks[week.end] || alongWeeks[week.end]) continue;
      queue
        .enqueue(week.end, async (signal) => {
          const { data } = await getBoughtWith(
            url,
            token,
            basketSearch(searched, week, codes),
            signal,
          );
          if (data.error || !data.stores)
            throw new Error(data.msg ?? "The items didn't load");
          return { parts: alongParts(data.stores), names: data.names ?? {} };
        })
        .then((done) => {
          if (done) dispatch(addAlongWeek({ end: week.end, ...done }));
        })
        .catch(() => dispatch(failAlongWeek(week.end)));
    }
    return () => queue.abortAll();
  }, [dispatch, url, token, searched, codes, now, prior, ready, cartTry]);
};

/**
 * Reads the carts that held either list, whichever tab is open: the report's weeks, the
 * weeks before, then what else was in them, so the slowest never holds up the rest.
 */
export const useLoadCarts = () => {
  const { dispatch, searched } = useItemCompsCtx();
  const key = usePairKey();
  const sales = useWeekLoad().state;
  const { settled } = useCartLoad();
  const fits = !useTooManyCodes();

  // A new search forgets the codes too, so it is told them again.
  useEffect(() => {
    dispatch(matchCarts(key));
  }, [dispatch, key, searched]);

  const ready = fits && sales.now === "in";
  useLoadPeriod("now", ready);
  useLoadPeriod("prior", ready && settled.now && sales.prior === "in");
  useLoadAlong(ready && settled.now && settled.prior);
};
