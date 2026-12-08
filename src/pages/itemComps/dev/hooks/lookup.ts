// Hooks
import { useState } from "react";
import { useToast } from "../../../../components/toasts/hooks/useToast";
import { useCardSearch, useItemCompsCtx } from ".";

// Redux
import {
  addListSearch,
  renameCompList,
  startComps,
} from "../../../../features/dev/devItemCompsSlice";

// API
import { getProductLookup } from "../../../../api/lossPrevention";

// Utils
import { createRequestQueue } from "../../../../utils/requestQueue";
import { reasonOf } from "../../../../utils/serverError";
import { SIDES } from "../utils";
import { addedNote, foundItems } from "../utils/lists";
import { codeSpellings, matchUpcs } from "../utils/upcs";
import { compPeriods, searchScope, WEEKS } from "../utils/weeks";

// Interfaces
import type { Side } from "../../../../components-dev/compare/interfaces";
import type {
  ProductLookupProduct,
  ProductLookupResp,
} from "../../../../interfaces";
import type { CompSearch } from "../../../../interfaces/itemComps";
import type { BoxSearch, DayRange } from "../interfaces";

/** Four weeks at a time, both lists' searches together. */
const queue = createRequestQueue({ concurrency: 4 });

/** Keeps two searches' weeks apart in the queue. */
let asked = 0;

/**
 * Looks items up over the report's weeks and the weeks before, so an item that has
 * stopped selling can still go in a list. A week to a call, the report's first: the
 * server takes far longer over all of them at once.
 *
 * Only the report's weeks have to load. `missing` names the weeks before if any didn't.
 * `at` is where to look: the page's own search, or the card's before it has become that.
 * Null when the user signed out meanwhile, so nothing of theirs reaches the next one.
 */
export const useLookup = () => {
  const { dispatch, url, token, searched } = useItemCompsCtx();

  return async (
    opts: { productCodes?: string[]; searchString?: string },
    at: CompSearch | null = searched,
  ) => {
    if (!at) return null;
    const periods = compPeriods(at.weekEnding);
    const read = async (days: DayRange): Promise<ProductLookupProduct[]> => {
      const resp: ProductLookupResp = (
        await getProductLookup(
          url,
          token,
          days.start,
          days.end,
          at.group ? 1 : 0,
          at.id,
          at.group ? 0 : 1,
          opts,
        )
      ).data;
      if (resp.error) throw new Error(resp.msg ?? "The search failed");
      return resp.products ?? [];
    };
    const readAll = (weeks: DayRange[]) =>
      Promise.allSettled(
        weeks.map((days) => queue.enqueue(`${++asked}`, () => read(days))),
      );
    const [now, prior] = await Promise.all([
      readAll(periods.now),
      readAll(periods.prior),
    ]);
    if (dispatch((_, getState) => getState().app.token) !== token) return null;
    const lost = now.find((w) => w.status === "rejected");
    if (lost) throw lost.reason;
    const products = (weeks: typeof now) =>
      weeks.flatMap((w) => (w.status === "fulfilled" ? (w.value ?? []) : []));
    return {
      scope: searchScope(at),
      items: foundItems(products(now), products(prior)),
      missing: prior.some((w) => w.status === "rejected")
        ? [`Some of the ${WEEKS} weeks before`]
        : [],
    };
  };
};

/** Looks UPCs up the same way. Each comes back in the spelling that sold, or as No sales. */
export const useUpcLookup = () => {
  const lookup = useLookup();
  return async (upcs: string[], at?: CompSearch) => {
    const found = await lookup(
      { productCodes: [...new Set(upcs.flatMap(codeSpellings))] },
      at,
    );
    return found && { ...found, items: matchUpcs(upcs, found.items) };
  };
};

/** The card's latest search. It outlives the card, which forgets one still running when the page is left. */
let latest = 0;

/**
 * The search card's button: finds each list's items, by name or by UPC, then opens
 * the lists with them in. A box left empty leaves its list empty. If nothing could
 * be searched the card stays, to try again. Only the latest search counts.
 */
export const useBuildLists = () => {
  const { dispatch, pair } = useItemCompsCtx();
  const cardSearch = useCardSearch();
  const lookup = useLookup();
  const upcLookup = useUpcLookup();
  const toast = useToast();
  const [building, setBuilding] = useState<boolean>(false);

  const build = async (searches: Record<Side, BoxSearch | null>) => {
    const at = cardSearch();
    const asked = SIDES.flatMap((side) => {
      const search = searches[side];
      return search ? [{ side, id: pair[side], search }] : [];
    });
    if (!at.id || !asked.length) return;
    setBuilding(true);
    const run = ++latest;
    const answers = await Promise.allSettled(
      asked.map(({ search }) =>
        search.kind === "upcs"
          ? upcLookup(search.upcs, at)
          : lookup({ searchString: search.label }, at),
      ),
    );
    setBuilding(false);
    if (run !== latest) return;

    answers.forEach((answer, i) => {
      const { side, search } = asked[i];
      if (answer.status === "rejected")
        toast.error(
          `${search.kind === "upcs" ? `List ${side}'s UPCs` : `"${search.label}"`} didn't search: ${reasonOf(answer.reason)}`,
        );
    });
    if (!answers.some((a) => a.status === "fulfilled" && a.value)) return;

    dispatch(startComps(at));
    answers.forEach((answer, i) => {
      const { side, id, search } = asked[i];
      if (!id || answer.status === "rejected" || !answer.value) return;
      dispatch(
        addListSearch({
          id,
          search: { label: search.label, kind: search.kind, ...answer.value },
        }),
      );
      if (search.kind === "upcs") {
        dispatch(renameCompList({ id, name: search.name }));
        toast.success(`List ${side}: ${addedNote(answer.value.items)}`);
      }
    });
  };

  return { building, build };
};
