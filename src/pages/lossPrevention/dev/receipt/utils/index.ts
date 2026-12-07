// Utils
import { isCancelled, isTender } from "../../../../../components-dev/transactions/utils";
import { isExceptionLine } from "../../../../../utils/exceptionLines";

// Interfaces
import type { TransactionListItem } from "../../../../../interfaces";

/** The receipt rail's square icon buttons. */
export const RAIL_ICON_BUTTON = "cc-btn-outline w-7 h-7 flex items-center justify-center p-0";

/** A receipt's line is one of the exceptions when it isn't a sale, a tender or a note. */
export const isExceptionReceiptLine = (l: Pick<TransactionListItem, "sale_type">) =>
  isExceptionLine(l) && l.sale_type !== "Sale";

/** A receipt's item lines: everything but its payments (marked by type or by code) and its notes. */
export const receiptItems = (lines: TransactionListItem[]) =>
  lines.filter((l) => !isTender(l) && l.sale_type !== "Description");

/** A voided line: taken off the sale, so it is not in the total. */
const isVoided = (l: TransactionListItem) => String(l.sale_type ?? "").toLowerCase().includes("void");

/**
 * A receipt's totals, by the same rule as the library's receipt: voided and cancelled lines were taken off the sale, so
 * they are shown but not added; a refund is money out of the register, so it is. The exceptions' dollars are each
 * type's sum taken as a size, as the page adds them, so a refund never cancels a void.
 */
export const receiptTotals = (lines: TransactionListItem[]) => {
  const items = receiptItems(lines);
  const counted = items.filter((l) => !isVoided(l) && !isCancelled(l));
  const subtotal = counted.reduce((s, l) => s + (l.net_sales ?? 0), 0);
  const tax = counted.reduce((s, l) => s + (l.total_rounded_tax ?? 0), 0);
  const exceptions = items.filter(isExceptionReceiptLine);
  const byType = new Map<string, number>();
  exceptions.forEach((l) => byType.set(l.sale_type, (byType.get(l.sale_type) ?? 0) + (l.net_sales ?? 0)));
  return {
    subtotal,
    tax,
    total: subtotal + tax,
    tenders: lines.filter(isTender),
    itemCount: items.length,
    exceptionCount: exceptions.length,
    exceptionAmount: [...byType.values()].reduce((s, v) => s + Math.abs(v), 0),
  };
};
