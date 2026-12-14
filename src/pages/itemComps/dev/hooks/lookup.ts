// Hooks
import { useEffect, useRef, useState } from "react";
import { useToast } from "../../../../components/toasts/hooks/useToast";
import { useCardSearch, useItemCompsCtx } from ".";

// Redux
import {
  addCompList,
  addListSearch,
  clearCompList,
  refreshListSearch,
  renameCompList,
  setCompView,
  startComps,
} from "../../../../features/dev/devItemCompsSlice";

// API
import { getProductLookup } from "../../../../api/lossPrevention";

// Utils
import { createRequestQueue } from "../../../../utils/requestQueue";
import { reasonOf } from "../../../../utils/serverError";
import { SIDES } from "../utils";
import { askedFor, asName, sameItems, searchWords } from "../utils/card";
import { addedNote, foundItems, plural, shorterForms } from "../utils/lists";
import { codeSpellings, itemsIn, matchUpcs, NO_SALES } from "../utils/upcs";
import { compPeriods, searchScope, SOLD_HERE, WEEKS } from "../utils/weeks";

// Interfaces
import type { Side } from "../../../../components-dev/compare/interfaces";
import type {
  ProductLookupProduct,
  ProductLookupResp,
} from "../../../../interfaces";
import type { CompSearch, UpcFile } from "../../../../interfaces/itemComps";
import type {
  BoxAnswer,
  BoxProblem,
  BoxSearch,
  DayRange,
} from "../interfaces";

/** Four weeks at a time, both lists' searches together. */
const queue = createRequestQueue({ concurrency: 4 });

/** Keeps two searches' weeks apart in the queue. */
let asked = 0;

/**
 * Looks items up over the report's weeks and the weeks before, so an item that has
 * stopped selling can still go in a list. A week to a call, the report's first: the
 * server takes far longer over all of them at once. A week that fails is asked for again.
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
        weeks.map((days) =>
          queue.enqueue(`${++asked}`, () => read(days).catch(() => read(days))),
        ),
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
      items: foundItems(products(now), products(prior), opts.searchString),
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

/**
 * Runs each list's searches again wherever the store, group or date has changed since,
 * so a list holds what sold where the report looks. What was unticked stays so. A search
 * that fails keeps its old items, with its note and Search again.
 */
export const useFollowSearch = () => {
  const { dispatch, searched } = useItemCompsCtx();
  const lookup = useLookup();
  const upcLookup = useUpcLookup();
  const running = useRef<Set<string>>(new Set());
  const scope = searched ? searchScope(searched) : null;

  useEffect(() => {
    if (!scope) return;
    const lists = dispatch((_, getState) => getState().dev.itemComps.lists);
    for (const list of lists)
      for (const s of list.searches) {
        const key = `${list.id}|${s.label}|${scope}`;
        if (s.scope === scope || running.current.has(key)) continue;
        running.current.add(key);
        (s.kind === "name"
          ? lookup({ searchString: s.label })
          : upcLookup(s.items.map((i) => i.code))
        )
          .then((found) => {
            // Only where the report still looks: the store or date may have moved again.
            const now = dispatch(
              (_, getState) => getState().dev.itemComps.searched,
            );
            if (found && now && found.scope === searchScope(now))
              dispatch(
                refreshListSearch({ id: list.id, search: { ...s, ...found } }),
              );
          })
          .catch(() => undefined)
          .finally(() => running.current.delete(key));
      }
  }, [scope]);
};

/** The card's latest search. It outlives the card, which forgets one still running when the page is left. */
let latest = 0;

/**
 * The search card's button: finds each list's items, puts them in lists A and B in place of
 * what they held, and opens the lists. It says whether it did.
 * A name finds every item called that, or only the ones in the file when there is one.
 *
 * It opens them only when both have something that sold and they aren't the same items.
 * Until then the card stays as it was typed, and `problems` says what is wrong with each
 * box. Only the latest search counts.
 */
export const useBuildLists = () => {
  const { dispatch } = useItemCompsCtx();
  const cardSearch = useCardSearch();
  const lookup = useLookup();
  const upcLookup = useUpcLookup();
  const toast = useToast();
  const [building, setBuilding] = useState<boolean>(false);
  const [problems, setProblems] = useState<Partial<Record<Side, BoxProblem>>>(
    {},
  );

  const byName = async (
    name: string,
    at: CompSearch,
    file: UpcFile | null,
  ): Promise<BoxAnswer> => {
    const found = await lookup({ searchString: name }, at);
    if (!found) return null;
    if (!found.items.length)
      return {
        text: `No items named "${name}" ${SOLD_HERE}`,
        name,
        forms: shorterForms(name),
      };
    if (!file) return [{ ...found, label: name, kind: "name" }];
    const items = itemsIn(file.upcs, found.items);
    return items.length
      ? [{ ...found, items, label: `"${name}" in ${file.name}`, kind: "upcs" }]
      : {
          text: `${plural(found.items.length, "item")} named "${name}" sold here, but none are in ${file.name}`,
        };
  };

  const byUpc = async (
    { label, upcs }: Extract<BoxSearch, { kind: "upcs" }>,
    at: CompSearch,
  ): Promise<BoxAnswer> => {
    const found = await upcLookup(upcs, at);
    if (!found) return null;
    if (found.items.some((i) => i.name !== NO_SALES))
      return [{ ...found, label, kind: "upcs" }];
    if (upcs.length > 1) return { text: `None of these UPCs ${SOLD_HERE}` };
    // A short number can be a brand: 1792, 1800.
    const named = upcs[0].length < 8 ? await byName(upcs[0], at, null) : [];
    return named === null || (Array.isArray(named) && named.length)
      ? named
      : { text: `Nothing numbered or named ${upcs[0]} ${SOLD_HERE}` };
  };

  const find = async (
    search: BoxSearch | null,
    at: CompSearch,
    file: UpcFile | null,
  ): Promise<BoxAnswer> => {
    try {
      if (search?.kind === "upcs") return await byUpc(search, at);
      if (search?.kind !== "names") return null;
      const answers = await Promise.all(
        search.names.map((name) => byName(name, at, file)),
      );
      const wrong = answers.find((a) => !Array.isArray(a));
      return wrong === undefined
        ? answers.flatMap((a) => (Array.isArray(a) ? a : []))
        : wrong;
    } catch (err) {
      return {
        text: `${searchWords(search)} didn't load: ${reasonOf(err)}. Try again.`,
      };
    }
  };

  const build = async (
    boxes: Record<Side, string>,
    searches: Record<Side, BoxSearch | null>,
    file: UpcFile | null,
  ): Promise<boolean> => {
    const at = cardSearch();
    if (!at.id) return false;
    setBuilding(true);
    setProblems({});
    const run = ++latest;
    const [A, B] = await Promise.all(
      SIDES.map((side) => find(searches[side], at, file)),
    );
    setBuilding(false);
    if (run !== latest || !A || !B) return false;

    const asking = (side?: Side) =>
      askedFor(searchScope(at), file, boxes, side);
    if (!Array.isArray(A) || !Array.isArray(B)) {
      setProblems({
        ...(Array.isArray(A) ? {} : { A: { ...A, asked: asking("A") } }),
        ...(Array.isArray(B) ? {} : { B: { ...B, asked: asking("B") } }),
      });
      return false;
    }
    const found = { A, B };
    if (sameItems(found)) {
      setProblems({
        B: { text: "These are the same items as List A", asked: asking() },
      });
      return false;
    }

    dispatch(startComps(at));
    // Every new search lands on the list builder, to set the lists before comparing.
    dispatch(setCompView("lists"));
    for (const side of SIDES) {
      // The search replaces what A and B held. A side taken out gets a new list.
      const pairNow = () => dispatch((_, get) => get().dev.itemComps.pair);
      if (!pairNow()[side]) dispatch(addCompList());
      const id = pairNow()[side]!;
      const search = searches[side];
      dispatch(clearCompList(id));
      for (const s of found[side]) dispatch(addListSearch({ id, search: s }));
      const [first] = found[side];
      const name =
        search?.kind === "upcs"
          ? first.kind === "upcs"
            ? search.name
            : first.label
          : asName(boxes[side].split(/[\n\r,;]+/).join(", "));
      dispatch(renameCompList({ id, name }));
      if (search?.kind === "upcs" && first.kind === "upcs")
        toast.success(`List ${side}: ${addedNote(first.items)}`);
    }
    if (file) {
      const items = SIDES.flatMap((s) => found[s].flatMap((f) => f.items));
      const placed = new Set(items.map((i) => i.code));
      const left = file.upcs.filter(
        (u) => !codeSpellings(u).some((c) => placed.has(c)),
      ).length;
      if (left)
        toast.success(
          `${left} of ${plural(file.upcs.length, "UPC")} in ${file.name} fit neither list`,
        );
    }
    return true;
  };

  return { building, problems, build };
};
