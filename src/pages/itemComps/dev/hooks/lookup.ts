// Hooks
import { useState } from "react";
import { useToast } from "../../../../components/toasts/hooks/useToast";
import { useCardSearch, useItemCompsCtx } from ".";

// Redux
import { addListSearch, startComps } from "../../../../features/dev/devItemCompsSlice";

// API
import { getProductLookup } from "../../../../api/lossPrevention";

// Utils
import { reasonOf } from "../../../../utils/serverError";
import { SIDES } from "../utils";
import { foundItems } from "../utils/lists";
import { compPeriods, searchScope, spanOf } from "../utils/weeks";

// Interfaces
import type { Side } from "../../../../components-dev/compare/interfaces";
import type { ProductLookupProduct, ProductLookupResp } from "../../../../interfaces";
import type { CompSearch } from "../../../../interfaces/itemComps";
import type { DayRange } from "../interfaces";

/**
 * Looks items up over the report's weeks, the weeks before and last year, so an
 * item that has stopped selling can still go in a list.
 *
 * Only the report's weeks have to load. `missing` names any of the others that didn't.
 * `at` is where to look: the page's own search, or the card's before it has become that.
 */
export const useLookup = () => {
  const { url, token, searched, weeks } = useItemCompsCtx();

  return async (opts: { productCodes?: string[]; searchString?: string }, at: CompSearch | null = searched) => {
    if (!at) return null;
    const periods = compPeriods(at.weekEnding, weeks);
    const read = async (days: DayRange): Promise<ProductLookupProduct[]> => {
      const resp: ProductLookupResp = (
        await getProductLookup(url, token, days.start, days.end, at.group ? 1 : 0, at.id, at.group ? 0 : 1, opts)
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
      scope: searchScope(at, weeks),
      items: foundItems(now.value, [prior, ly].flatMap((p) => (p.status === "fulfilled" ? p.value : []))),
      missing: [prior.status === "rejected" ? `The ${weeks} weeks before` : "", ly.status === "rejected" ? "Last year" : ""].filter(Boolean),
    };
  };
};

/**
 * The search card's button: finds each list's items, then opens the lists with
 * them in. A name left empty leaves its list empty. If nothing could be searched
 * the card stays, to try again.
 */
export const useBuildLists = () => {
  const { dispatch, pair } = useItemCompsCtx();
  const cardSearch = useCardSearch();
  const lookup = useLookup();
  const toast = useToast();
  const [building, setBuilding] = useState<boolean>(false);

  const build = async (names: Record<Side, string>) => {
    const at = cardSearch();
    if (!at.id) return;
    const asked = SIDES.map((side) => ({ id: pair[side], label: names[side].trim().toLowerCase() })).filter((a) => a.label);
    setBuilding(true);
    const answers = await Promise.allSettled(asked.map((a) => lookup({ searchString: a.label }, at)));
    setBuilding(false);

    answers.forEach((answer, i) => {
      if (answer.status === "rejected") toast.error(`"${asked[i].label}" didn't search: ${reasonOf(answer.reason)}`);
    });
    if (asked.length && answers.every((a) => a.status === "rejected")) return;

    dispatch(startComps(at));
    answers.forEach((answer, i) => {
      const { id, label } = asked[i];
      if (id && answer.status === "fulfilled" && answer.value) dispatch(addListSearch({ id, search: { label, kind: "name", ...answer.value } }));
    });
  };

  return { building, build };
};
