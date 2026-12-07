// Hooks
import { useState } from "react";
import { useToast } from "../../../../../components/toasts/hooks/useToast";
import { useItemCompsCtx } from "../../hooks";

// Redux
import { addListSearch } from "../../../../../features/dev/devItemCompsSlice";

// API
import { getProductLookup } from "../../../../../api/lossPrevention";

// Utils
import { reasonOf } from "../../../../../utils/serverError";
import { compPeriods, searchScope, spanOf } from "../../utils/weeks";
import { plural } from "../../utils/lists";
import { codeSpellings, foundItems, matchUpcs, NO_SALES } from "../utils";

// Interfaces
import type { ProductLookupProduct, ProductLookupResp } from "../../../../../interfaces";
import type { DayRange } from "../../interfaces";

/**
 * Looks items up over the report's weeks, the weeks before and last year, so an
 * item that has stopped selling can still go in a list.
 *
 * Only the report's weeks have to load. `missing` names any of the others that didn't.
 */
const useLookup = () => {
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

/** The editor's name search. `busy` is the text being searched, `nothing` the last text that found no items. */
export const useNameSearch = (listId: string) => {
  const { dispatch } = useItemCompsCtx();
  const lookup = useLookup();
  const toast = useToast();
  const [busy, setBusy] = useState<string | null>(null);
  const [nothing, setNothing] = useState<string | null>(null);

  const search = async (text: string) => {
    const label = text.trim().toLowerCase();
    setBusy(label);
    setNothing(null);
    try {
      const found = await lookup({ searchString: label });
      if (!found) return;
      if (found.items.length) dispatch(addListSearch({ id: listId, search: { label, kind: "name", ...found } }));
      else setNothing(label);
    } catch (err) {
      toast.error(`"${label}" didn't search: ${reasonOf(err)}`);
    } finally {
      setBusy(null);
    }
  };

  return { busy, nothing, search, clearNothing: () => setNothing(null) };
};

/** Adds pasted or uploaded UPCs to a list, checking which of them sold. True once they are in. */
export const useAddUpcs = (listId: string) => {
  const { dispatch } = useItemCompsCtx();
  const lookup = useLookup();
  const toast = useToast();
  const [adding, setAdding] = useState<boolean>(false);

  const add = async (upcs: string[], label: string) => {
    setAdding(true);
    try {
      const found = await lookup({ productCodes: [...new Set(upcs.flatMap(codeSpellings))] });
      if (!found) return false;
      const items = matchUpcs(upcs, found.items);
      const unsold = items.filter((i) => i.name === NO_SALES).length;
      dispatch(addListSearch({ id: listId, search: { label, kind: "upcs", scope: found.scope, missing: found.missing, items } }));
      const added = `${plural(items.length, "UPC")} added`;
      toast.success(unsold ? `${added} | ${unsold} didn't sell: kept as No sales` : added);
      return true;
    } catch (err) {
      toast.error(`The UPCs weren't added: ${reasonOf(err)}`);
      return false;
    } finally {
      setAdding(false);
    }
  };

  return { adding, add };
};
