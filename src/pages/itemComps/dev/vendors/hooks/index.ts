// Hooks
import { useEffect, useMemo } from "react";
import { useItemCompsCtx } from "../../hooks";
import { usePairCodes, usePeriods } from "../../hooks/report";

// Redux
import { addVendorWeek, failVendorWeek, startVendorWeeks } from "../../../../../features/dev/devItemCompsSlice";

// API
import { getRollup } from "../../../../../api/rollup";

// Utils
import { createRequestQueue } from "../../../../../utils/requestQueue";
import { compactVendors, listVendors, vendorSums } from "../utils";

/** Two at a time: a group's week takes about 11 seconds. */
const queue = createRequestQueue({ concurrency: 2 });

/** Reads every vendor's sales for the report's weeks, a week to a call, newest first. */
export const useLoadVendors = () => {
  const { dispatch, url, token, searched, vendorTry } = useItemCompsCtx();
  const { now } = usePeriods();

  useEffect(() => {
    if (!searched) return;
    queue.startRun();
    dispatch(startVendorWeeks());
    const held = dispatch((_, getState) => getState().dev.itemComps.vendorWeeks);
    for (const days of [...now].reverse()) {
      if (held[days.end]) continue;
      queue
        .enqueue(days.end, async () => {
          const { data } = await getRollup(url, token, {
            by: "vendor",
            startDate: days.start,
            endDate: days.end,
            useGroups: searched.group ? 1 : 0,
            singleStore: searched.group ? 0 : 1,
            searchValue: searched.id,
          });
          if (data.error) throw new Error(data.msg ?? "The vendors didn't load");
          return data.rows ?? [];
        })
        .then((rows) => {
          if (rows) dispatch(addVendorWeek({ end: days.end, rows: compactVendors(rows) }));
        })
        .catch(() => dispatch(failVendorWeek(days.end)));
    }
    return () => queue.abortAll();
  }, [dispatch, url, token, searched, now, vendorTry]);
};

/** The vendors for the store picked or the whole group, and how many of the weeks are in. */
export const useVendors = () => {
  const { vendorWeeks, failedVendorWeeks, weekRows, store, noWarehouse } = useItemCompsCtx();
  const { now } = usePeriods();
  const codes = usePairCodes();

  const supplied = useMemo(
    () =>
      listVendors(
        now.flatMap((d) => weekRows[d.end]?.rows ?? []),
        codes,
        store,
      ),
    [now, weekRows, codes, store],
  );
  const vendors = useMemo(
    () =>
      vendorSums(
        now.flatMap((d) => vendorWeeks[d.end] ?? []),
        supplied,
        store,
        noWarehouse,
      ),
    [now, vendorWeeks, supplied, store, noWarehouse],
  );
  return {
    vendors,
    held: now.filter((d) => vendorWeeks[d.end]).length,
    total: now.length,
    failed: now.some((d) => failedVendorWeeks.includes(d.end) && !vendorWeeks[d.end]),
  };
};
