// Utils
import { SIDES } from ".";
import { changeIn } from "./format";
import { plain } from "./readouts";

// Interfaces
import type { Side } from "../../../../components-dev/compare/interfaces";
import type { AlongPart } from "../../../../interfaces/itemComps";
import type {
  AlongItem,
  AlongSort,
  BasketSums,
  ByPeriod,
  LoadState,
  Moved,
} from "../interfaces";

/** The most items listed. */
const TOP_ITEMS = 50;

/** Closer than this, in points, is even. */
const EVEN = 1;

/** How many of each list's carts held each code. */
const heldBy = (parts: AlongPart[]) => {
  const counts = new Map<string, Record<Side, number>>();
  for (const p of parts)
    p.codes.forEach((code, i) => {
      const held = counts.get(code);
      if (held) {
        held.A += p.A[i];
        held.B += p.B[i];
      } else counts.set(code, { A: p.A[i], B: p.B[i] });
    });
  return counts;
};

/** Each list's count as a percent of its carts. */
const shareOf = (held: Record<Side, number>, sums: BasketSums) => {
  const pct = (side: Side) =>
    sums[side].all.carts ? (held[side] / sums[side].all.carts) * 100 : null;
  return { A: pct("A"), B: pct("B") };
};

/** Everything in either list's carts, neither list's own items. One only in the weeks before isn't listed. */
export const alongItems = (
  parts: ByPeriod<AlongPart[]>,
  sums: ByPeriod<BasketSums>,
  names: Record<string, string>,
): AlongItem[] => {
  const before = heldBy(parts.prior);
  return [...heldBy(parts.now)].map(([code, carts]) => {
    const then = before.get(code) ?? { A: 0, B: 0 };
    return {
      code,
      name: names[code] ?? code,
      carts,
      share: shareOf(carts, sums.now),
      prior: { carts: then, share: shareOf(then, sums.prior) },
    };
  });
};

/** What was in either list's carts in the weeks before and in neither's in these, with no share of these. */
export const stoppedAlong = (
  parts: ByPeriod<AlongPart[]>,
  sums: ByPeriod<BasketSums>,
  names: Record<string, string>,
): AlongItem[] => {
  const now = heldBy(parts.now);
  const none = { A: 0, B: 0 };
  return [...heldBy(parts.prior)]
    .filter(([code, then]) => {
      const held = now.get(code);
      return then.A + then.B > 0 && !(held && held.A + held.B > 0);
    })
    .map(([code, then]) => ({
      code,
      name: names[code] ?? code,
      carts: none,
      share: shareOf(none, sums.now),
      prior: { carts: then, share: shareOf(then, sums.prior) },
    }));
};

/** An item's change in points of each list's carts, or "New" when none of the weeks before's had it. */
export const alongMoved = (
  { carts, share, prior }: AlongItem,
  state: LoadState,
): Record<Side, Moved> => {
  const fresh = SIDES.every((s) => !prior.carts[s]);
  const of = (side: Side): Moved => {
    if (state !== "in") return state === "loading" ? "loading" : undefined;
    const [now, then] = [share[side], prior.share[side]];
    if (now === null || then === null) return undefined;
    if (fresh) return carts[side] ? plain("New") : undefined;
    return changeIn(now - then, " pts");
  };
  return { A: of("A"), B: of("B") };
};

/** The list an item leans to and by how many points. Null when they are about even, or only one list has carts. */
export const leanOf = ({ A, B }: AlongItem["share"]) =>
  A === null || B === null || Math.abs(A - B) < EVEN
    ? null
    : { side: (A > B ? "A" : "B") as Side, by: Math.abs(A - B) };

/** The most common items, or the ones leaning to a list, furthest first. Leaning is by points, so something rare never leads it. `of` picks the shares to rank on: the weeks before's, for what stopped. */
export const sortedAlong = (
  items: AlongItem[],
  sort: AlongSort,
  of: (i: AlongItem) => AlongItem["share"] = (i) => i.share,
): AlongItem[] => {
  const rank = (i: AlongItem) => {
    const share = of(i);
    const [a, b] = [share.A ?? 0, share.B ?? 0];
    return sort === "common" ? a + b : sort === "A" ? a - b : b - a;
  };
  return items
    .filter((i) => sort === "common" || leanOf(of(i))?.side === sort)
    .sort((x, y) => rank(y) - rank(x))
    .slice(0, TOP_ITEMS);
};
