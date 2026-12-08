// Hooks
import { useEffect } from "react";
import { useItemCompsCtx } from ".";
import { usePeriods, useWantedCodes } from "./report";

// Redux
import {
  addCompWeek,
  failCompWeek,
  startCompWeeks,
} from "../../../../features/dev/devItemCompsSlice";

// API
import {
  getItemActions,
  ITEM_ACTIONS_MAX_CODES,
  type ItemActionsResp,
} from "../../../../api/subMargins";

// Utils
import { inBatches } from "../../../../utils/paging";
import { createRequestQueue } from "../../../../utils/requestQueue";
import { missingCodes } from "../utils/report";
import { compactRows } from "../utils/rows";

/** Four weeks at a time, so a group's 8 don't all reach the server together. */
const queue = createRequestQueue({ concurrency: 4 });

/**
 * Reads item sales a week at a time: the report's weeks first, newest first, then
 * the weeks before. Only what isn't held is asked for, so swapping a list in
 * reads just the difference.
 *
 * It runs on both screens: Your lists needs each item's sub department, and Compare
 * then has most of its sales already.
 */
export const useLoadWeeks = () => {
  const { dispatch, url, token, searched, weekTry } = useItemCompsCtx();
  const wantedCodes = useWantedCodes();
  const periods = usePeriods();

  useEffect(() => {
    if (!searched || !wantedCodes) return;
    const codes = wantedCodes.split(",");
    queue.startRun();
    dispatch(startCompWeeks());
    const held = dispatch((_, getState) => getState().dev.itemComps.weekRows);

    for (const days of [periods.now, periods.prior].flatMap((p) =>
      [...p].reverse(),
    )) {
      const wanted = missingCodes(held, days, codes);
      if (!wanted.length) continue;
      queue
        .enqueue(days.end, async (signal) => {
          const answers: ItemActionsResp[] = [];
          for (const batch of inBatches(wanted, ITEM_ACTIONS_MAX_CODES)) {
            const resp = await getItemActions(
              url,
              token,
              days.start,
              days.end,
              searched.group ? 1 : 0,
              searched.id,
              searched.group ? 0 : 1,
              batch,
              signal,
            );
            answers.push(resp.data);
          }
          return answers;
        })
        .then((answers) => {
          if (!answers) return;
          const { rows, stores, names, subs } = compactRows(
            answers.flatMap((a) => a.data),
          );
          const storeCount = answers[0]?.store_count ?? 0;
          dispatch(
            addCompWeek({
              end: days.end,
              week: { codes: wanted, rows },
              stores,
              names,
              subs,
              storeCount,
            }),
          );
        })
        .catch(() => dispatch(failCompWeek(days.end)));
    }
    return () => queue.abortAll();
  }, [dispatch, url, token, searched, wantedCodes, periods, weekTry]);
};
