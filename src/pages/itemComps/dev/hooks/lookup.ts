// Hooks
import { useItemCompsCtx } from ".";

// API
import { getProductLookup } from "../../../../api/lossPrevention";

// Utils
import { foundItems } from "../utils/lists";
import { compPeriods, searchScope, spanOf } from "../utils/weeks";

// Interfaces
import type { ProductLookupProduct, ProductLookupResp } from "../../../../interfaces";
import type { DayRange } from "../interfaces";

/**
 * Looks items up over the report's weeks, the weeks before and last year, so an
 * item that has stopped selling can still go in a list.
 *
 * Only the report's weeks have to load. `missing` names any of the others that didn't.
 */
export const useLookup = () => {
  const { url, token, searched, weeks } = useItemCompsCtx();

  return async (opts: { productCodes?: string[]; searchString?: string }) => {
    if (!searched) return null;
    const periods = compPeriods(searched.weekEnding, weeks);
    const read = async (days: DayRange): Promise<ProductLookupProduct[]> => {
      const resp: ProductLookupResp = (
        await getProductLookup(url, token, days.start, days.end, searched.group ? 1 : 0, searched.id, searched.group ? 0 : 1, opts)
      ).data;
      if (resp.error) throw new Error(resp.msg ?? "The search failed");
      return resp.products ?? [];
    };
    const [now, prior, ly] = await Promise.allSettled([
      read(spanOf(periods.now)),
      read(spanOf(periods.prior)),
      read(spanOf(periods.ly)),
    ]);
    if (now.status === "rejected") throw now.reason;
    return {
      scope: searchScope(searched, weeks),
      items: foundItems(now.value, [prior, ly].flatMap((p) => (p.status === "fulfilled" ? p.value : []))),
      missing: [prior.status === "rejected" ? `The ${weeks} weeks before` : "", ly.status === "rejected" ? "Last year" : ""].filter(Boolean),
    };
  };
};
