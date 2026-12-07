// Utils
import { SIDES } from "../../utils";
import { amount } from "../../utils/format";

// Interfaces
import type { Side } from "../../../../../components-dev/compare/interfaces";
import type { CartPart } from "../../../../../interfaces/itemComps";
import type { BasketSums, Figure } from "../../interfaces";
import type { AlongItem, AlongSort } from "../interfaces";

/** An item row: rank, name, the two shares on one scale, each as a figure, and which list it leans to. */
export const ALONG_COLS = "grid grid-cols-[22px_minmax(0,1fr)_minmax(0,1.1fr)_54px_54px_minmax(96px,0.4fr)] gap-3 items-center px-2";

/** The most items listed. */
export const TOP_ITEMS = 50;

/** Closer than this, in points, is even. */
const EVEN = 1;

/** Everything in either list's carts, neither list's own items. */
export const alongItems = (parts: CartPart[], sums: BasketSums, names: Record<string, string>): AlongItem[] => {
  const counts = new Map<string, Record<Side, number>>();
  for (const p of parts)
    for (const side of SIDES)
      p[side].codes.forEach((code, i) => {
        const held = counts.get(code) ?? { A: 0, B: 0 };
        held[side] += p[side].counts[i];
        counts.set(code, held);
      });
  const pct = (n: number, side: Side) => (sums[side].all.carts ? (n / sums[side].all.carts) * 100 : 0);
  return [...counts].map(([code, n]) => ({ code, name: names[code] ?? code, share: { A: pct(n.A, "A"), B: pct(n.B, "B") } }));
};

/** The first of them in the order asked for. Leaning is by points, so something rare never leads it. */
export const sortedAlong = (items: AlongItem[], sort: AlongSort): AlongItem[] => {
  const rank = ({ share: { A, B } }: AlongItem) => (sort === "common" ? A + B : sort === "A" ? A - B : B - A);
  return [...items].sort((x, y) => rank(y) - rank(x)).slice(0, TOP_ITEMS);
};

/** The end of the scale every row shares: the biggest share, rounded up so its quarters are whole. */
export const alongScale = (items: AlongItem[]) => Math.max(4, Math.ceil(Math.max(0, ...items.flatMap((i) => [i.share.A, i.share.B])) / 4) * 4);

/** "Coke +5.1 pts", or "Even". */
export const leanText = ({ A, B }: AlongItem["share"], names: Record<Side, string>) =>
  Math.abs(A - B) < EVEN ? "Even" : `${A > B ? names.A : names.B} +${Math.abs(A - B).toFixed(1)} pts`;

const topFigure = (item: AlongItem | undefined, name: string): Figure => ({
  key: "top",
  label: `Most common with ${name}`,
  value: item?.name ?? "—",
  sub: item ? `in ${item.share.A.toFixed(1)}% of ${name} carts` : "Nothing else was in these carts",
  tip: item?.name,
});

/** The three figures: carts with both lists, what A's carts held most, and what leans furthest to B. */
export const alongFigures = (items: AlongItem[], sums: BasketSums, names: Record<Side, string>): Figure[] => {
  const top = items.reduce<AlongItem | undefined>((t, i) => (i.share.A > (t?.share.A ?? 0) ? i : t), undefined);
  const lean = items.reduce<AlongItem | undefined>((t, i) => (i.share.B - i.share.A > (t ? t.share.B - t.share.A : EVEN) ? i : t), undefined);
  const part = (side: Side) => `${sums[side].all.carts ? ((sums.both / sums[side].all.carts) * 100).toFixed(1) : "0.0"}% of ${names[side]} carts`;
  return [
    { key: "both", label: "Carts with both lists", value: amount(sums.both, "qty"), sub: `${part("A")} | ${part("B")}` },
    topFigure(top, names.A),
    {
      key: "lean",
      label: `Leans most to ${names.B}`,
      value: lean?.name ?? "—",
      sub: lean ? `+${(lean.share.B - lean.share.A).toFixed(1)} pts more often with ${names.B}` : "Nothing by a point or more",
      tip: lean?.name,
    },
  ];
};
