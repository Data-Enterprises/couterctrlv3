// Interfaces
import type { CashierDetails } from "../../../../../../interfaces";
import type { RecapExceptions } from "../interfaces/index";

/** The types the card asks for and lists, in this order. Tender is a
 *  payment, not an exception, so it is never asked for. */
export const EXCEPTION_TYPES = [
  "Voided",
  "Cancelled",
  "Refunded",
  "No Sale",
  "Backup",
];

/** How the card names a type. */
const TYPE_LABEL: Record<string, string> = { "No Sale": "No sale" };

/** A No Sale opens the drawer and rings nothing: no qty, no amount. */
const RINGS_NOTHING = new Set(["No Sale"]);

const rank = (t: string) => {
  const i = EXCEPTION_TYPES.indexOf(t);
  return i === -1 ? EXCEPTION_TYPES.length : i;
};

/** The card's order for exception types: the usual ones first, the rest by name. */
export const byTypeOrder = (a: { type: string }, b: { type: string }) =>
  rank(a.type) - rank(b.type) || a.type.localeCompare(b.type);

/**
 * One day's exceptions from Loss Prevention's summary (`POST /cashiers/`).
 *
 * Its rows are one per type: distinct receipts, qty and amount. The day's
 * transactions are its overall receipt count, so a receipt with a void and a
 * refund counts once. The amount is the one Loss Prevention shows (sales plus
 * tax, less store coupons), taken as positive because refunds come back
 * negative. A No Sale rings nothing, so it has neither qty nor amount.
 *
 * Only types with a transaction that day appear.
 */
export const dayExceptions = (
  rows: CashierDetails[],
  transactionCount: number,
): RecapExceptions => {
  const types = rows
    .filter((r) => (r.transaction_count || 0) > 0)
    .map((r) => {
      const type = String(r.sale_type ?? "").trim() || "Other";
      const nothing = RINGS_NOTHING.has(type);
      return {
        type,
        label: TYPE_LABEL[type] ?? type,
        transactions: r.transaction_count || 0,
        qty: nothing ? null : Math.abs(r.qty || 0),
        amount: nothing ? null : Math.abs(r.amount || 0),
      };
    })
    .sort(byTypeOrder);
  return {
    transactions: transactionCount || 0,
    amount: types.reduce((n, t) => n + (t.amount ?? 0), 0),
    types,
  };
};

/** A day with no exception lines. */
export const NO_EXCEPTIONS: RecapExceptions = {
  transactions: 0,
  amount: 0,
  types: [],
};
