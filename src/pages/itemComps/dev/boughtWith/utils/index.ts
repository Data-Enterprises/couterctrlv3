// Utils
import { SIDES } from "../../utils";
import { leanOf, sortedAlong } from "../../utils/along";
import { amount } from "../../utils/format";
import { basketSums } from "../../utils/receipts";

// Interfaces
import type { Side } from "../../../../../components-dev/compare/interfaces";
import type { CartPart } from "../../../../../interfaces/itemComps";
import type { AlongItem, BasketSums, Figure } from "../../interfaces";
import type { AlongCarts } from "../interfaces";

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

/** The item in these carts: how many of each list's held it. */
export const alongIn = (parts: CartPart[], code: string): AlongCarts => {
  const { A, B } = basketSums(parts);
  const carts = { A: A.all.carts, B: B.all.carts };
  const held = { A: 0, B: 0 };
  for (const p of parts)
    for (const side of SIDES)
      held[side] += p[side].counts[p[side].codes.indexOf(code)] ?? 0;
  const pct = (side: Side) =>
    carts[side] ? (held[side] / carts[side]) * 100 : null;
  return { held, carts, share: { A: pct("A"), B: pct("B") } };
};

/** The open item: its share of each list's carts, and which it leans to. */
export const itemFigures = (
  item: AlongItem,
  sums: BasketSums,
  names: Record<Side, string>,
): Figure[] => {
  const lean = leanOf(item.share);
  const less = lean && item.share[lean.side === "A" ? "B" : "A"];
  const empty = SIDES.find((s) => item.share[s] === null);
  const times =
    lean && less
      ? `${((item.share[lean.side] ?? 0) / less).toFixed(1)} times as often`
      : "";
  return [
    ...SIDES.map((side) => ({
      key: side,
      label: `${names[side]} baskets`,
      side,
      value: shareText(item.share[side]),
      sub: `${amount(item.carts[side], "qty")} of ${amount(sums[side].all.carts, "qty")}`,
    })),
    {
      key: "lean",
      label: "Leans",
      value: leanText(item.share, names),
      sub: lean
        ? times || `Only in ${names[lean.side]} baskets`
        : empty
          ? `No ${names[empty]} baskets to compare`
          : "Under a point apart",
    },
  ];
};

/** The carts with both lists, then each list's most common item and the one leaning furthest to it. */
export const alongFigures = (
  items: AlongItem[],
  sums: BasketSums,
  names: Record<Side, string>,
): Figure[] => {
  const part = (side: Side) =>
    `${sums[side].all.carts ? ((sums.both / sums[side].all.carts) * 100).toFixed(1) : "0.0"}% of ${names[side]}`;
  return [
    {
      key: "both",
      label: "Had both lists",
      value: amount(sums.both, "qty"),
      sub: `${part("A")} | ${part("B")}`,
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
            ? `${shareText(top.share[side])} of ${names[side]} baskets`
            : "Nothing else in these baskets",
          tip: top?.name,
        },
        {
          key: `${side}-lean`,
          label: "Leans most",
          side,
          value: lean?.name ?? "—",
          sub: lean
            ? leanText(lean.share, names)
            : "Nothing by a point or more",
          tip: lean?.name,
        },
      ];
    }),
  ];
};
