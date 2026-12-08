// Hooks
import { useEffect, useMemo } from "react";
import { useItemCompsCtx } from ".";
import { usePairCodes, usePeriods, useWeekLoad } from "./report";

// Redux
import {
  addReceipts,
  failReceipts,
  matchReceipts,
  planReceipts,
  setReceiptRun,
} from "../../../../features/dev/devItemCompsSlice";

// API
import {
  getProductLookup,
  getTransactionList,
} from "../../../../api/lossPrevention";
import { ITEM_ACTIONS_MAX_CODES } from "../../../../api/subMargins";

// Utils
import { inBatches } from "../../../../utils/paging";
import { createRequestQueue } from "../../../../utils/requestQueue";
import { reasonOf } from "../../../../utils/serverError";
import { regularAt } from "../utils/prices";
import {
  addLines,
  basketSums,
  MANY_STORES,
  partsOf,
  planOf,
  receiptLoad,
  storeParts,
  tallyCarts,
  weekParts,
} from "../utils/receipts";

// Interfaces
import type {
  ProductLookupResp,
  TransactionListItem,
} from "../../../../interfaces";
import type { ReceiptBatch } from "../../../../interfaces/itemComps";
import type { Cart, DayRange } from "../interfaces";

/** Four reads at a time, the most the server was tested with. */
const queue = createRequestQueue({ concurrency: 4 });

/** A batch with only returns has no sale lines, which the server answers as an error. It is an empty batch, not a failure. */
const isEmpty = (msg: string | undefined) => /no records/i.test(msg ?? "");

/** Runs a read, and once more if it fails. */
const twice = async <T>(
  read: () => Promise<T>,
  signal: AbortSignal,
): Promise<T> => {
  try {
    return await read();
  } catch (err) {
    if (signal.aborted) throw err;
    return read();
  }
};

/**
 * Reads every receipt that held either list, for Summary, Baskets and Bought with. It finds
 * them all first, so the total is known, then reads them newest week first, a store
 * at a time. Each is added up and dropped. Stopping, or leaving the page, keeps what
 * is in, and it carries on from there. It waits for every week of the item sales, which
 * hold the regular prices that tell a deal from the rest.
 */
export const useLoadReceipts = () => {
  const { dispatch, url, token, searched, receiptRun, receiptTry } =
    useItemCompsCtx();
  const codes = usePairCodes();
  const { now } = usePeriods();
  const ready = useWeekLoad().state.now === "in";

  // A new search forgets the codes too, so it is told them again.
  useEffect(() => {
    dispatch(
      matchReceipts({
        A: [...codes.A].sort().join(),
        B: [...codes.B].sort().join(),
      }),
    );
  }, [dispatch, codes, searched]);

  useEffect(() => {
    // Read fresh: the effect above may just have emptied it.
    const state = () => dispatch((_, getState) => getState().dev.itemComps);
    if (!searched || !ready || state().receiptRun !== "on") return;
    const user = dispatch((_, getState) => getState().user);
    const companyOf = (storeid: number) =>
      user.assignedStores.find((s) => s.storeid === storeid)?.company ??
      user.company;
    const newest = [...now].reverse();
    const regular = regularAt(
      now.flatMap((d) => state().weekRows[d.end]?.rows ?? []),
    );
    let live = true;
    queue.startRun();

    const find = (days: DayRange) =>
      queue
        .enqueue(days.end, (signal) =>
          twice(async () => {
            const ids: string[] = [];
            for (const productCodes of inBatches(
              [...codes.A, ...codes.B],
              ITEM_ACTIONS_MAX_CODES,
            )) {
              const { group, id } = searched;
              const resp: ProductLookupResp = (
                await getProductLookup(
                  url,
                  token,
                  days.start,
                  days.end,
                  group ? 1 : 0,
                  id,
                  group ? 0 : 1,
                  { productCodes },
                  signal,
                )
              ).data;
              if (signal.aborted) break;
              if (resp.error)
                throw new Error(resp.msg ?? "The receipts weren't found");
              ids.push(...(resp.transaction_ids ?? []));
            }
            return ids;
          }, signal),
        )
        .then((ids) => {
          if (ids)
            dispatch(
              planReceipts({ end: days.end, batches: planOf(ids, days.end) }),
            );
        })
        .catch(() => dispatch(failReceipts(days.end)));

    const read = (batch: ReceiptBatch) =>
      queue
        .enqueue(batch.key, (signal) =>
          twice(async () => {
            const carts = new Map<string, Cart>();
            const names: Record<string, string> = {};
            for (
              let page = 1, pages = 1;
              page <= pages && !signal.aborted;
              page++
            ) {
              const { data } = await getTransactionList(
                url,
                token,
                batch.ids,
                page,
                "Sale",
                "",
                signal,
              ).catch((err) => ({
                data: { error: 1, msg: reasonOf(err) },
              }));
              if (data.error && isEmpty(data.msg)) break;
              if (data.error)
                throw new Error(data.msg ?? "The receipts didn't load");
              pages = data.total_pages ?? 1;
              addLines(
                carts,
                names,
                (data.transactions ?? []) as TransactionListItem[],
                codes,
                companyOf,
                regular,
              );
            }
            return { parts: tallyCarts(carts.values(), codes), names };
          }, signal),
        )
        .then((done) => {
          if (done) dispatch(addReceipts({ key: batch.key, ...done }));
        })
        .catch(() => dispatch(failReceipts(batch.key)));

    const run = async () => {
      const before = state();
      await Promise.all(
        newest
          .filter(
            (d) =>
              !before.receiptPlan[d.end] &&
              !before.failedReceipts.includes(d.end),
          )
          .map(find),
      );
      if (!live) return;
      const { receiptPlan, receiptParts, failedReceipts } = state();
      for (const batch of newest.flatMap((d) => receiptPlan[d.end] ?? []))
        if (!receiptParts[batch.key] && !failedReceipts.includes(batch.key))
          void read(batch);
    };
    void run();

    return () => {
      live = false;
      queue.abortAll();
    };
  }, [
    dispatch,
    url,
    token,
    searched,
    codes,
    now,
    ready,
    receiptRun,
    receiptTry,
  ]);
};

/** Starts the receipts for a tab that shows them: by itself for one store or a group up to the limit. True when a bigger group has to be asked about first. */
export const useStartReceipts = () => {
  const { dispatch, searched, storeCount, receiptRun, receiptCodes } =
    useItemCompsCtx();
  const idle = receiptRun === "idle";
  const starts =
    idle && (!searched?.group || (storeCount > 0 && storeCount <= MANY_STORES));

  // New lists set the run back to idle just after this has started it, so it starts again for them.
  useEffect(() => {
    if (starts) dispatch(setReceiptRun("on"));
  }, [dispatch, starts, receiptCodes]);

  return idle && !!searched?.group && storeCount > MANY_STORES;
};

/** How far the receipts have got. */
export const useReceiptLoad = () => {
  const { receiptPlan, receiptParts, failedReceipts } = useItemCompsCtx();
  const { now } = usePeriods();
  return useMemo(
    () => receiptLoad(receiptPlan, receiptParts, failedReceipts, now),
    [receiptPlan, receiptParts, failedReceipts, now],
  );
};

/** The carts read so far, for the store picked or the whole group: all together, by week, and on a whole group by store. */
export const useCarts = () => {
  const { searched, receiptPlan, receiptParts, failedReceipts, store } =
    useItemCompsCtx();
  const { now } = usePeriods();
  const wholeGroup = !!searched?.group && !store;
  return useMemo(() => {
    const parts = partsOf(receiptPlan, receiptParts, now, store);
    return {
      parts,
      sums: basketSums(parts),
      weeks: weekParts(receiptPlan, receiptParts, failedReceipts, now, store),
      stores: wholeGroup ? storeParts(parts) : null,
    };
  }, [receiptPlan, receiptParts, failedReceipts, now, store, wholeGroup]);
};
