// Utils
import { SIDES } from "../../utils";
import {
  basketSums,
  cartCount,
  measured,
  measureMoved,
  MEASURES,
} from "../../utils/carts";
import { amount, changeOf, wasLine } from "../../utils/format";
import { plain } from "../../utils/readouts";
import { changePct, changePts } from "../../utils/report";

// Interfaces
import type { Side } from "../../../../../components-dev/compare/interfaces";
import type {
  BasketSums,
  ByPeriod,
  CartMeasure,
  Figure,
  LoadState,
  MeasureKey,
  Moved,
  PairRow,
  WeekPair,
  WeekParts,
} from "../../interfaces";
import type { CartGroup } from "../interfaces";

/** A store row: its name, then the four sets of carts. */
export const STORE_COLS =
  "grid grid-cols-[minmax(0,1.4fr)_repeat(4,minmax(0,1fr))] gap-3 items-center px-2";

/** A list's deal carts, then its regular ones. */
export const DEAL_ROWS: { kind: "deal" | "regular"; label: string }[] = [
  { kind: "deal", label: "Deal" },
  { kind: "regular", label: "Regular" },
];

/** The deal box's columns: what the line is, then deal, then regular. */
export const DEAL_BOX_COLS =
  "grid grid-cols-[minmax(0,1fr)_64px_64px] gap-x-3 items-center";

/** A list's colour under its name, at the head of its deal block. */
export const SIDE_RULE: Record<Side, string> = {
  A: "border-brand_navy",
  B: "border-compare_b",
};

/** Each list's deal bar, then its regular one, lighter. */
export const DEAL_BAR: Record<Side, Record<"deal" | "regular", string>> = {
  A: { deal: "bg-brand_navy", regular: "bg-brand_navy/40" },
  B: { deal: "bg-compare_b", regular: "bg-compare_b/40" },
};

/** Each list's prior bar: a pale outline beside the last weeks'. */
export const PRIOR_BAR: Record<Side, string> = {
  A: "bg-brand_navy/15 border-brand_navy/35",
  B: "bg-compare_b/15 border-compare_b/35",
};

/** The top of the deal bars' scale: the largest figure of either list, then or before, so the two blocks compare. */
export const dealTop = (measure: CartMeasure, ...periods: BasketSums[]) =>
  Math.max(
    0,
    ...periods.flatMap((sums) =>
      SIDES.flatMap((s) =>
        DEAL_ROWS.map(({ kind }) => measure.of(sums[s][kind]) ?? 0),
      ),
    ),
  );

/** How many of a list's baskets were on deal, of its deal and regular ones together. */
export const dealShare = ({ deal, regular }: BasketSums[Side]) => {
  const total = deal.carts + regular.carts;
  return {
    pct: total ? Math.round((deal.carts / total) * 100) : null,
    deal: deal.carts,
    total,
  };
};

/** The tallest deal bar, in pixels, under its figure. */
export const BAR_MAX = 44;

/** A bar's height, as its share of the scale's top. */
export const barHeight = (value: number | null, top: number) =>
  value && value > 0 && top > 0 ? `${(value / top) * BAR_MAX}px` : "0px";

/** The four sets of carts, in the order a store row has them. */
export const cartGroups = (sums: BasketSums): CartGroup[] =>
  SIDES.flatMap((side) =>
    DEAL_ROWS.map(({ kind }) => ({
      key: `${side}-${kind}`,
      sums: sums[side][kind],
    })),
  );

/** A store's four sets of carts, each with its change on the weeks before. A store with none then has no change. */
export const storeCells = (
  m: CartMeasure,
  now: BasketSums,
  prior: BasketSums | undefined,
  state: LoadState,
): { key: string; value: string; change: Moved }[] => {
  const was = prior && cartGroups(prior);
  return cartGroups(now).map((g, i) => ({
    key: g.key,
    value: measured(m, g.sums),
    change:
      state !== "in"
        ? measureMoved(m, { now: g.sums, prior: g.sums }, state)
        : was
          ? measureMoved(m, { now: g.sums, prior: was[i].sums }, state)
          : undefined,
  }));
};

/** A percent, or a dash with nothing to work it out on. */
const pct = (v: number | null) => (v === null ? "—" : `${v.toFixed(1)}%`);

const partOf = (part: number, all: number) => (all ? (part / all) * 100 : null);

/** Each list's carts and the share that had it on deal, then the carts that had both. */
export const basketFigures = (
  { now, prior }: ByPeriod<BasketSums>,
  names: Record<Side, string>,
  state: ByPeriod<LoadState>,
): Figure[] => {
  const dealt = ({ all, deal }: BasketSums[Side]) =>
    partOf(deal.carts, all.carts);
  const had = (sums: BasketSums) => pct(partOf(sums.both, cartCount(sums)));
  return [
    ...SIDES.flatMap((side): Figure[] => {
      const [carts, were] = [now[side].all.carts, prior[side].all.carts];
      const [share, was] = [dealt(now[side]), dealt(prior[side])];
      return [
        {
          key: side,
          label: `${names[side]} baskets`,
          side,
          value: amount(carts, "qty"),
          change: changeOf(state, changePct(carts, were), "%"),
          sub: wasLine(state, amount(were, "qty")),
        },
        {
          key: `${side}-deal`,
          label: `${names[side]} on deal`,
          side,
          value: pct(share),
          change: changeOf(state, changePts(share, was), " pts"),
          sub: wasLine(state, pct(was)),
          tip: `${amount(now[side].deal.carts, "qty")} baskets | A basket with deal and regular items counts as a deal basket`,
        },
      ];
    }),
    {
      key: "both",
      label: "Had both",
      value: amount(now.both, "qty"),
      change: changeOf(state, changePct(now.both, prior.both), "%"),
      sub: `${had(now)} of baskets${state.prior === "in" ? ` | prior ${had(prior)}` : ""}`,
    },
  ];
};

/** Each measure over all of a list's carts, with its change on the weeks before. */
export const basketRows = (
  { now, prior }: ByPeriod<BasketSums>,
  state: LoadState,
): PairRow<MeasureKey>[] =>
  MEASURES.map((m) => {
    const value = (side: Side) =>
      now[side].all.carts ? plain(measured(m, now[side].all)) : null;
    const change = (side: Side) =>
      measureMoved(m, { now: now[side].all, prior: prior[side].all }, state);
    return {
      key: m.key,
      label: m.label,
      sub: m.sub,
      values: { A: value("A"), B: value("B") },
      changes: { A: change("A"), B: change("B") },
    };
  });

/** How many carts had each list, by week. */
export const cartWeeks = (weeks: WeekParts[]): WeekPair[] =>
  weeks.map(({ days, carts }) => {
    const sums = carts && basketSums(carts);
    return {
      days,
      values: { A: sums && sums.A.all.carts, B: sums && sums.B.all.carts },
    };
  });
