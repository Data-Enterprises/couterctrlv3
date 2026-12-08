// Utils
import { SIDES } from "../../utils";
import { amount } from "../../utils/format";
import { basketSums } from "../../utils/receipts";

// Interfaces
import type { Side } from "../../../../../components-dev/compare/interfaces";
import type { CartPart } from "../../../../../interfaces/itemComps";
import type { BasketSums, Figure } from "../../interfaces";
import type { AlongCarts, AlongItem, AlongSort } from "../interfaces";

/** A store row: its name, the two shares as bars, then each as a figure. */
export const STORE_COLS = "grid grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)_56px_56px] gap-3 items-center px-2";

/** The most items listed. */
const TOP_ITEMS = 50;

/** Closer than this, in points, is even. */
const EVEN = 1;

/** A share as text, with a dash where there are no carts to work it out on. */
export const shareText = (v: number | null) => (v === null ? "—" : `${v.toFixed(1)}%`);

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
  return [...counts].map(([code, n]) => ({ code, name: names[code] ?? code, carts: n, share: { A: pct(n.A, "A"), B: pct(n.B, "B") } }));
};

/** The list an item leans to and by how many points. Null when they are about even. */
const leanOf = ({ A, B }: AlongItem["share"]) => (Math.abs(A - B) < EVEN ? null : { side: (A > B ? "A" : "B") as Side, by: Math.abs(A - B) });

/** The most common items, or the ones leaning to a list, furthest first. Leaning is by points, so something rare never leads it. */
export const sortedAlong = (items: AlongItem[], sort: AlongSort): AlongItem[] => {
  const rank = ({ share: { A, B } }: AlongItem) => (sort === "common" ? A + B : sort === "A" ? A - B : B - A);
  return items
    .filter((i) => sort === "common" || leanOf(i.share)?.side === sort)
    .sort((x, y) => rank(y) - rank(x))
    .slice(0, TOP_ITEMS);
};

/** "Coke +5.1 pts", or "Even". */
export const leanText = (share: AlongItem["share"], names: Record<Side, string>) => {
  const lean = leanOf(share);
  return lean ? `${names[lean.side]} +${lean.by.toFixed(1)} pts` : "Even";
};

/** The item in these carts: how many of each list's held it. */
export const alongIn = (parts: CartPart[], code: string): AlongCarts => {
  const { A, B } = basketSums(parts);
  const carts = { A: A.all.carts, B: B.all.carts };
  const held = { A: 0, B: 0 };
  for (const p of parts) for (const side of SIDES) held[side] += p[side].counts[p[side].codes.indexOf(code)] ?? 0;
  const pct = (side: Side) => (carts[side] ? (held[side] / carts[side]) * 100 : null);
  return { held, carts, share: { A: pct("A"), B: pct("B") } };
};

/** The open item: its share of each list's carts, and which it leans to. */
export const itemFigures = (item: AlongItem, sums: BasketSums, names: Record<Side, string>): Figure[] => {
  const lean = leanOf(item.share);
  const less = lean && item.share[lean.side === "A" ? "B" : "A"];
  return [
    ...SIDES.map((side) => ({
      key: side,
      label: `${names[side]} carts`,
      side,
      value: shareText(sums[side].all.carts ? item.share[side] : null),
      sub: `${amount(item.carts[side], "qty")} of ${amount(sums[side].all.carts, "qty")}`,
    })),
    {
      key: "lean",
      label: "Leans",
      value: leanText(item.share, names),
      sub: lean ? (less ? `${(item.share[lean.side] / less).toFixed(1)} times as often` : `Only in ${names[lean.side]} carts`) : "Under a point apart",
    },
  ];
};

/** The carts with both lists, then each list's most common item and the one leaning furthest to it. */
export const alongFigures = (items: AlongItem[], sums: BasketSums, names: Record<Side, string>): Figure[] => {
  const part = (side: Side) => `${sums[side].all.carts ? ((sums.both / sums[side].all.carts) * 100).toFixed(1) : "0.0"}% of ${names[side]}`;
  return [
    { key: "both", label: "Had both lists", value: amount(sums.both, "qty"), sub: `${part("A")} | ${part("B")}` },
    ...SIDES.flatMap((side): Figure[] => {
      const top = items.reduce<AlongItem | undefined>((t, i) => (i.share[side] > (t?.share[side] ?? 0) ? i : t), undefined);
      const [lean] = sortedAlong(items, side);
      return [
        {
          key: `${side}-top`,
          label: "Most common",
          side,
          value: top?.name ?? "—",
          sub: top ? `${shareText(top.share[side])} of ${names[side]} carts` : "Nothing else in these carts",
          tip: top?.name,
        },
        {
          key: `${side}-lean`,
          label: "Leans most",
          side,
          value: lean?.name ?? "—",
          sub: lean ? leanText(lean.share, names) : "Nothing by a point or more",
          tip: lean?.name,
        },
      ];
    }),
  ];
};
