// Hooks
import { useAppSelector } from "../../../../hooks";
import { selectCodes, selectLoad, selectPeriods } from "./report";

// API
import { BASKET_MAX_CODES } from "../../../../api/baskets";

// Utils
import { createSelector } from "@reduxjs/toolkit";
import { alongItems, stoppedAlong } from "../utils/along";
import { basketSums, cartLoad, storeParts, weekParts } from "../utils/carts";

// Interfaces
import type { RootState } from "../../../../store";
import type { StoreParts, WeekParts } from "../interfaces";

const comps = (s: RootState) => s.dev.itemComps;
const store = (s: RootState) => comps(s).store;
const searched = (s: RootState) => comps(s).searched;

/** Nothing held, for lists the carts weren't counted for. */
const NONE = { carts: {}, along: {}, lostCarts: [], lostAlong: [] };

/** The two lists' codes as the slice keeps them, to tell which lists the carts are for. */
const selectPairKey = createSelector([selectCodes], ({ A, B }) => ({
  A: [...A].sort().join(),
  B: [...B].sort().join(),
}));

/** How many codes the two lists hold when that is more than the server takes, else 0. */
const selectOver = createSelector([selectCodes], ({ A, B }) =>
  A.size + B.size > BASKET_MAX_CODES ? A.size + B.size : 0,
);

/** What is held for the lists showing. */
const selectHeld = createSelector(
  [
    selectPairKey,
    (s: RootState) => comps(s).cartCodes,
    (s: RootState) => comps(s).cartWeeks,
    (s: RootState) => comps(s).alongWeeks,
    (s: RootState) => comps(s).failedCartWeeks,
    (s: RootState) => comps(s).failedAlongWeeks,
  ],
  (key, held, carts, along, lostCarts, lostAlong) =>
    key.A === held.A && key.B === held.B
      ? { carts, along, lostCarts, lostAlong }
      : NONE,
);

/** The carts' regular prices come from the item sales, so a period without those has none. */
const selectCartLoad = createSelector(
  [selectHeld, selectPeriods, selectLoad],
  ({ carts, lostCarts }, periods, { state }) =>
    cartLoad(carts, lostCarts, periods, {
      now: state.now === "failed",
      prior: state.prior === "failed",
    }),
);

/** An item's share is of the carts, so a period without those has none. */
const selectAlongLoad = createSelector(
  [selectHeld, selectPeriods, selectCartLoad],
  ({ along, lostAlong }, periods, { state }) =>
    cartLoad(along, lostAlong, periods, {
      now: state.now === "failed",
      prior: state.prior === "failed",
    }),
);

const selectWeeks = createSelector(
  [selectHeld, selectPeriods, store],
  ({ carts, along }, { now, prior }, picked) => ({
    now: weekParts(carts, along, now, picked),
    prior: weekParts(carts, along, prior, picked),
  }),
);

const cartsOf = (weeks: WeekParts[]) => weeks.flatMap((w) => w.carts ?? []);
const alongOf = (weeks: WeekParts[]) => weeks.flatMap((w) => w.along ?? []);

/** A whole group's sums count their stores, so an average from one store's carts isn't given as the group's. */
const selectSums = createSelector(
  [selectWeeks, searched, store],
  ({ now, prior }, at, picked) => {
    const group = !!at?.group && !picked;
    return {
      now: basketSums(cartsOf(now), group),
      prior: basketSums(cartsOf(prior), group),
    };
  },
);

const selectStores = createSelector([selectWeeks], ({ now }) =>
  storeParts(now),
);

const selectPriorStores = createSelector([selectWeeks], ({ prior }) =>
  Object.fromEntries(storeParts(prior).map((p) => [p.key, p])),
);

const selectStoppedAlong = createSelector(
  [selectWeeks, selectSums, (s: RootState) => comps(s).alongNames],
  ({ now, prior }, sums, names) =>
    stoppedAlong({ now: alongOf(now), prior: alongOf(prior) }, sums, names),
);

const selectAlongItems = createSelector(
  [selectWeeks, selectSums, (s: RootState) => comps(s).alongNames],
  ({ now, prior }, sums, names) =>
    alongItems({ now: alongOf(now), prior: alongOf(prior) }, sums, names),
);

/** The two lists' codes, as the carts are kept for them. */
export const usePairKey = () => useAppSelector(selectPairKey);

/** How many codes the lists hold when that is too many for Baskets, else 0. */
export const useTooManyCodes = () => useAppSelector(selectOver);

/** How far the carts have got. */
export const useCartLoad = () => useAppSelector(selectCartLoad);

/** How far what else was in them has got. */
export const useAlongLoad = () => useAppSelector(selectAlongLoad);

/** Each week's carts and what else was in them, at the store picked or the whole group. */
export const useCartWeeks = () => useAppSelector(selectWeeks);

/** The carts of each period added up. */
export const useCartSums = () => useAppSelector(selectSums);

/** Every store's carts, most first. Null when one store is showing. */
export const useCartStores = () =>
  useAppSelector((s) =>
    comps(s).searched?.group && !store(s) ? selectStores(s) : null,
  );

/** What was in the carts in the weeks before and not in these. Partial until the weeks before are all in. */
export const useStoppedAlong = () => useAppSelector(selectStoppedAlong);

/** Every store's carts in the weeks before, by store. Partial until they are all in. */
export const usePriorCartStores = (): Partial<Record<string, StoreParts>> =>
  useAppSelector(selectPriorStores);

/** Everything else in the carts, with its share of each list's. */
export const useAlongItems = () => useAppSelector(selectAlongItems);
