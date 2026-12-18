// Hooks
import { useEffect, useState } from "react";
import { useItemCompsCtx } from "../../../hooks";
import { usePairCodes, usePeriods } from "../../../hooks/report";

// API
import {
  getAllTransactionList,
  getProductLookup,
} from "../../../../../../api/lossPrevention";

// Utils
import { listPrices } from "../../../utils/prices";
import { spanOf } from "../../../utils/weeks";
import { basketScope, seenBaskets } from "../utils";

// Interfaces
import type { Side } from "../../../../../../components-dev/compare/interfaces";
import type { LoadState } from "../../../interfaces";
import type { SeenBasket } from "../interfaces";

/** The store the window looks at, or null on a group with no store picked. */
export const useBasketScope = () => {
  const { searched, store } = useItemCompsCtx();
  return basketScope(searched, store);
};

/**
 * Every basket that bought one list at the store, in the report's weeks: the ones that
 * rang its codes, then their lines. Read when the window opens and dropped when it closes.
 */
export const useSeenBaskets = (side: Side) => {
  const { url, token, weekRows } = useItemCompsCtx();
  const scope = useBasketScope();
  const codes = usePairCodes();
  const { now } = usePeriods();
  const [state, setState] = useState<LoadState>("loading");
  const [baskets, setBaskets] = useState<SeenBasket[]>([]);
  const storeid = scope?.storeid;
  const storeNumber = scope?.storeNumber ?? null;

  useEffect(() => {
    if (storeid === undefined) return;
    let live = true;
    const abort = new AbortController();
    const own = codes[side];
    const prices = listPrices(
      now.flatMap((d) => weekRows[d.end]?.rows ?? []),
      codes,
    );
    const { start, end } = spanOf(now);
    setState("loading");
    const read = async () => {
      const { data } = await getProductLookup(
        url,
        token,
        start,
        end,
        0,
        storeid,
        1,
        { productCodes: [...own] },
        abort.signal,
      );
      if (data.error) throw new Error(data.msg ?? "The baskets didn't load");
      const ids: string[] = data.transaction_ids ?? [];
      if (!ids.length) return [];
      const lines = await getAllTransactionList(url, token, ids, "Sale");
      if (lines.data.error !== 0)
        throw new Error(lines.data.msg ?? "The baskets didn't load");
      return seenBaskets(lines.data.transactions ?? [], own, prices, storeNumber);
    };
    read()
      .then((found) => {
        if (!live) return;
        setBaskets(found);
        setState("in");
      })
      .catch(() => {
        if (live) setState("failed");
      });
    return () => {
      live = false;
      abort.abort();
    };
  }, [url, token, weekRows, codes, now, side, storeid, storeNumber]);

  return { state, baskets };
};
