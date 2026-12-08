// Utils
import { SIDES } from ".";

// Interfaces
import type { Side } from "../../../../components-dev/compare/interfaces";
import type { CartPart } from "../../../../interfaces/itemComps";
import type { AlongItem, AlongSort, BasketSums } from "../interfaces";

/** The most items listed. */
const TOP_ITEMS = 50;

/** Closer than this, in points, is even. */
const EVEN = 1;

/** Everything in either list's carts, neither list's own items. */
export const alongItems = (
  parts: CartPart[],
  sums: BasketSums,
  names: Record<string, string>,
): AlongItem[] => {
  const counts = new Map<string, Record<Side, number>>();
  for (const p of parts)
    for (const side of SIDES)
      p[side].codes.forEach((code, i) => {
        const held = counts.get(code) ?? { A: 0, B: 0 };
        held[side] += p[side].counts[i];
        counts.set(code, held);
      });
  const pct = (n: number, side: Side) =>
    sums[side].all.carts ? (n / sums[side].all.carts) * 100 : null;
  return [...counts].map(([code, n]) => ({
    code,
    name: names[code] ?? code,
    carts: n,
    share: { A: pct(n.A, "A"), B: pct(n.B, "B") },
  }));
};

/** The list an item leans to and by how many points. Null when they are about even, or only one list has carts. */
export const leanOf = ({ A, B }: AlongItem["share"]) =>
  A === null || B === null || Math.abs(A - B) < EVEN
    ? null
    : { side: (A > B ? "A" : "B") as Side, by: Math.abs(A - B) };

/** The most common items, or the ones leaning to a list, furthest first. Leaning is by points, so something rare never leads it. */
export const sortedAlong = (
  items: AlongItem[],
  sort: AlongSort,
): AlongItem[] => {
  const rank = ({ share }: AlongItem) => {
    const [a, b] = [share.A ?? 0, share.B ?? 0];
    return sort === "common" ? a + b : sort === "A" ? a - b : b - a;
  };
  return items
    .filter((i) => sort === "common" || leanOf(i.share)?.side === sort)
    .sort((x, y) => rank(y) - rank(x))
    .slice(0, TOP_ITEMS);
};
