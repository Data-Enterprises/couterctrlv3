// Utils
import { rowPricedUnits } from "./pricedUnits";

// Interfaces
import type { ReceivedLine, StockMovement, SubDeptMargin } from "../interfaces";

/**
 * The span stock movement is measured over.
 *
 * It has to be a window where **both** sides are complete. Deliveries reach back
 * 90 days and sales cover the report window, so subtracting one from the other
 * across their own spans would credit every item with three months of receipts
 * against one week of sales — a few hundred phantom units on everything in the
 * store.
 *
 * Fourteen days is the most we can honestly claim and it costs nothing: the LW
 * rows are already fetched for the baseline columns, they just aren't displayed.
 * A shorter picked window narrows this automatically, because the span is
 * clamped to the sales actually in hand.
 */
export const MOVEMENT_DAYS = 14;

const DAY_MS = 86400000;

/** Inclusive day count between two yyyy-mm-dd dates. */
const daySpan = (start: string, end: string) =>
  Math.max(
    1,
    Math.round(
      (new Date(`${end}T12:00:00`).getTime() -
        new Date(`${start}T12:00:00`).getTime()) /
        DAY_MS,
    ) + 1,
  );

/**
 * One item's movement from `start` to `end`: received, sold and the difference.
 * `sales` are the item's rows for those days already; receivers from before
 * `start` are left out here. Null when it neither arrived nor sold.
 * `places` is how finely the figures are kept: a weight wants more than a tenth.
 */
export const stockMovement = (
  start: string,
  end: string,
  sales: SubDeptMargin[],
  receipts: ReceivedLine[],
  places = 1,
): StockMovement | null => {
  const by = 10 ** places;
  const round = (n: number) => Math.round(n * by) / by;
  const sold = sales.reduce((s, r) => s + rowPricedUnits(r), 0);
  const inSpan = receipts.filter((r) => r.date.slice(0, 10) >= start);
  const received = inSpan.reduce((s, r) => s + r.sellingUnits, 0);
  if (sales.length === 0 && received <= 0) return null;
  return {
    days: daySpan(start, end),
    start,
    received: round(received),
    sold: round(sold),
    net: round(received - sold),
    deliveries: inSpan.length,
  };
};
