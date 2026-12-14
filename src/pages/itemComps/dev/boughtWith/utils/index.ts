// Utils
import { SIDES } from "../../utils";
import { alongMoved, leanOf, sortedAlong } from "../../utils/along";
import { basketSums } from "../../utils/carts";
import { amount, changeIn, changeOf } from "../../utils/format";
import { changePct } from "../../utils/report";
import { WEEKS } from "../../utils/weeks";

// Interfaces
import type { Side } from "../../../../../components-dev/compare/interfaces";
import type { AlongPart, CartPart } from "../../../../../interfaces/itemComps";
import type {
  AlongItem,
  BasketSums,
  ByPeriod,
  Figure,
  LoadState,
  Moved,
  WeekPair,
  WeekParts,
} from "../../interfaces";
import type { AlongCarts, AlongStore } from "../interfaces";

/** A store row: its name, the two shares as bars, then each as a figure. */
export const STORE_COLS =
  "grid grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)_56px_56px] gap-3 items-center px-2";

/** A share as text, with a dash where there are no carts to work it out on. */
export const shareText = (v: number | null) =>
  v === null ? "—" : `${v.toFixed(1)}%`;

/** "Coke by 5.1 pts", or "Even". A dash when only one list has carts. */
export const leanText = (
  share: AlongItem["share"],
  names: Record<Side, string>,
) => {
  if (share.A === null || share.B === null) return "—";
  const lean = leanOf(share);
  return lean ? `${names[lean.side]} by ${lean.by.toFixed(1)} pts` : "Even";
};

/** The lean on a list row, with no "pts" so it doesn't read as a change: "Leans Coke by 5.1". */
export const listedLean = (
  share: AlongItem["share"],
  names: Record<Side, string>,
) => {
  const lean = leanOf(share);
  return lean
    ? `Leans ${names[lean.side]} by ${lean.by.toFixed(1)}`
    : leanText(share, names);
};

/** The lean a stopped item had in the weeks before: "Leaned Coke by 5.1". */
export const stoppedLean = (
  { prior }: Pick<AlongItem, "prior">,
  names: Record<Side, string>,
) => {
  const lean = leanOf(prior.share);
  return lean
    ? `Leaned ${names[lean.side]} by ${lean.by.toFixed(1)}`
    : prior.share.A === null || prior.share.B === null
      ? "—"
      : "Was even";
};

/** A store's share of each list's carts against the weeks before, in points. None for a store with no carts then. */
export const storeMoved = (
  { share, prior }: AlongStore,
  side: Side,
  state: LoadState,
): Moved => {
  if (state !== "in") return changeOf({ prior: state }, null, " pts");
  const [now, then] = [share[side], prior?.[side] ?? null];
  return now === null || then === null ? undefined : changeIn(now - then, " pts");
};

/** The item in these carts: how many of each list's held it. */
export const alongIn = (
  carts: CartPart[],
  along: AlongPart[],
  code: string,
): AlongCarts => {
  const { A, B } = basketSums(carts);
  const all = { A: A.all.carts, B: B.all.carts };
  const held = { A: 0, B: 0 };
  for (const p of along) {
    const at = p.codes.indexOf(code);
    if (at >= 0) for (const side of SIDES) held[side] += p[side][at];
  }
  const pct = (side: Side) =>
    all[side] ? (held[side] / all[side]) * 100 : null;
  return { held, carts: all, share: { A: pct("A"), B: pct("B") } };
};

/** The item's share of each list's carts by week, with none for a week that isn't in. */
export const alongWeeks = (weeks: WeekParts[], code: string): WeekPair[] =>
  weeks.map(({ days, carts, along }) => ({
    days,
    values:
      carts && along ? alongIn(carts, along, code).share : { A: null, B: null },
  }));

/** Adds what it was to a line, once the weeks before are in. */
const withWas = (text: string, prior: LoadState, was: string) =>
  prior === "in" ? `${text} | was ${was}` : text;

/** The lean it had, naming the list only if that was the other one: "8.7 pts". */
const leanWas = (
  { share, prior }: Pick<AlongItem, "share" | "prior">,
  names: Record<Side, string>,
) => {
  const was = leanOf(prior.share);
  return was && was.side === leanOf(share)?.side
    ? `${was.by.toFixed(1)} pts`
    : leanText(prior.share, names);
};

/** The open item: its share of each list's carts and which it leans to, each with what it was. */
export const itemFigures = (
  item: AlongItem,
  sums: ByPeriod<BasketSums>,
  names: Record<Side, string>,
  prior: LoadState,
): Figure[] => {
  const held = (carts: number, all: BasketSums, side: Side) =>
    `${amount(carts, "qty")} of ${amount(all[side].all.carts, "qty")}`;
  const lean = leanOf(item.share);
  const less = lean && item.share[lean.side === "A" ? "B" : "A"];
  const empty = SIDES.find((s) => item.share[s] === null);
  const moved = alongMoved(item, prior);
  const apart = lean
    ? less
      ? `${((item.share[lean.side] ?? 0) / less).toFixed(1)} times as often`
      : `Only in ${names[lean.side]} baskets`
    : empty
      ? `No ${names[empty]} baskets to compare`
      : "Under a point apart";
  return [
    ...SIDES.map((side) => ({
      key: side,
      label: `${names[side]} baskets`,
      side,
      value: shareText(item.share[side]),
      change: moved[side],
      sub: withWas(
        held(item.carts[side], sums.now, side),
        prior,
        held(item.prior.carts[side], sums.prior, side),
      ),
      tip:
        prior === "in"
          ? `${shareText(item.prior.share[side])} of ${names[side]} baskets in the prior ${WEEKS} weeks`
          : undefined,
    })),
    {
      key: "lean",
      label: "Leans",
      value: leanText(item.share, names),
      sub: withWas(apart, prior, leanWas(item, names)),
    },
  ];
};

/** The carts with both lists, then each list's most common item and the one leaning furthest to it. */
export const alongFigures = (
  items: AlongItem[],
  { now, prior }: ByPeriod<BasketSums>,
  names: Record<Side, string>,
  state: ByPeriod<LoadState>,
): Figure[] => {
  const pct = (sums: BasketSums, side: Side) =>
    `${sums[side].all.carts ? ((sums.both / sums[side].all.carts) * 100).toFixed(1) : "0.0"}%`;
  const part = (side: Side) => `${pct(now, side)} of ${names[side]}`;
  return [
    {
      key: "both",
      label: "Had both lists",
      value: amount(now.both, "qty"),
      change: changeOf(state, changePct(now.both, prior.both), "%"),
      sub: withWas(
        `${part("A")} | ${part("B")}`,
        state.prior,
        `${pct(prior, "A")} | ${pct(prior, "B")}`,
      ),
    },
    ...SIDES.flatMap((side): Figure[] => {
      const top = items.reduce<AlongItem | undefined>(
        (t, i) => ((i.share[side] ?? 0) > (t?.share[side] ?? 0) ? i : t),
        undefined,
      );
      const [lean] = sortedAlong(items, side);
      return [
        {
          key: `${side}-top`,
          label: "Most common",
          side,
          value: top?.name ?? "—",
          sub: top
            ? withWas(
                `${shareText(top.share[side])} of ${names[side]}`,
                state.prior,
                shareText(top.prior.share[side]),
              )
            : "Nothing else in these baskets",
          tip: top?.name,
        },
        {
          key: `${side}-lean`,
          label: "Leans most",
          side,
          value: lean?.name ?? "—",
          sub: lean
            ? withWas(
                leanText(lean.share, names),
                state.prior,
                leanWas(lean, names),
              )
            : "Nothing by a point or more",
          tip: lean?.name,
        },
      ];
    }),
  ];
};
