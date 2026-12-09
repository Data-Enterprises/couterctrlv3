// Hooks
import { useEffect, useMemo } from "react";
import { useItemCompsCtx } from ".";
import { usePairCodes, usePeriods, useWeekLoad } from "./report";

// Redux
import {
  addVendorWeek,
  failVendorWeek,
  startVendorWeeks,
} from "../../../../features/dev/devItemCompsSlice";

// API
import { getRollup } from "../../../../api/rollup";

// Utils
import { createRequestQueue } from "../../../../utils/requestQueue";
import {
  compactVendors,
  listVendors,
  supplierWeeks,
  vendorSums,
} from "../utils/vendors";

// Interfaces
import type { DayRange, LoadState } from "../interfaces";

/** Two at a time: a group's week takes about 11 seconds. */
const queue = createRequestQueue({ concurrency: 2 });

/**
 * Reads every vendor's sales a week to a call, newest first: the report's weeks, then
 * the weeks before for the change. It goes on whichever tab is open, once the report's
 * weeks of item sales are in, so it never holds them up.
 */
export const useLoadVendors = () => {
  const { dispatch, url, token, searched, vendorTry } = useItemCompsCtx();
  const { now, prior } = usePeriods();
  const waiting = useWeekLoad().state.now === "loading";

  useEffect(() => {
    if (!searched || waiting) return;
    queue.startRun();
    dispatch(startVendorWeeks());
    const held = dispatch(
      (_, getState) => getState().dev.itemComps.vendorWeeks,
    );
    for (const days of [...prior, ...now].reverse()) {
      if (held[days.end]) continue;
      queue
        .enqueue(days.end, async (signal) => {
          const { data } = await getRollup(
            url,
            token,
            {
              by: "vendor",
              startDate: days.start,
              endDate: days.end,
              useGroups: searched.group ? 1 : 0,
              singleStore: searched.group ? 0 : 1,
              searchValue: searched.id,
            },
            signal,
          );
          if (data.error)
            throw new Error(data.msg ?? "The vendors didn't load");
          return data.rows ?? [];
        })
        .then((rows) => {
          if (rows)
            dispatch(
              addVendorWeek({ end: days.end, rows: compactVendors(rows) }),
            );
        })
        .catch(() => dispatch(failVendorWeek(days.end)));
    }
    return () => queue.abortAll();
  }, [dispatch, url, token, searched, now, prior, waiting, vendorTry]);
};

/** The vendors for the store picked or the whole group, and how many of the report's weeks are in. */
export const useVendors = () => {
  const { vendorWeeks, failedVendorWeeks, weekRows, store, noWarehouse } =
    useItemCompsCtx();
  const { now, prior } = usePeriods();
  const codes = usePairCodes();

  // A vendor that supplied a list in either period is one of its vendors, so one that stopped is compared too.
  const supplied = useMemo(
    () =>
      listVendors(
        [...now, ...prior].flatMap((d) => weekRows[d.end]?.rows ?? []),
        codes,
        store,
      ),
    [now, prior, weekRows, codes, store],
  );
  const vendors = useMemo(
    () =>
      vendorSums(
        now.flatMap((d) => vendorWeeks[d.end] ?? []),
        prior.flatMap((d) => vendorWeeks[d.end] ?? []),
        supplied,
        store,
      ),
    [now, prior, vendorWeeks, supplied, store],
  );
  const counted = useMemo(
    () => vendors.filter((v) => !noWarehouse || v.kind !== "warehouse"),
    [vendors, noWarehouse],
  );
  const weeks = useMemo(
    () => supplierWeeks(vendorWeeks, { now, prior }, counted, store),
    [vendorWeeks, now, prior, counted, store],
  );
  const lost = (weeks: DayRange[]) =>
    weeks.some((d) => failedVendorWeeks.includes(d.end) && !vendorWeeks[d.end]);
  return {
    vendors,
    /** The vendors without the warehouse, unless it is asked for, and what each list's sold by week. */
    counted,
    weeks,
    held: now.filter((d) => vendorWeeks[d.end]).length,
    total: now.length,
    failed: lost(now),
    /** Whether the weeks before are all in, so there is a change to show. */
    prior: (prior.every((d) => vendorWeeks[d.end])
      ? "in"
      : lost(prior)
        ? "failed"
        : "loading") as LoadState,
  };
};
