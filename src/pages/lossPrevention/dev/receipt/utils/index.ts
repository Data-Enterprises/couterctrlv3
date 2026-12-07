// Utils
import { isExceptionLine } from "../../../../../utils/exceptionLines";

// Interfaces
import type { TransactionListItem } from "../../../../../interfaces";

/** The receipt rail's square icon buttons. */
export const RAIL_ICON_BUTTON = "cc-btn-outline w-7 h-7 flex items-center justify-center p-0";

/** A receipt's line is one of the exceptions when it isn't a sale, a tender or a note. */
export const isExceptionReceiptLine = (l: Pick<TransactionListItem, "sale_type">) =>
  isExceptionLine(l) && l.sale_type !== "Sale";

/** A receipt's totals: the items' net, the tax, the total, and the exception lines' dollars. */
export const receiptTotals = (lines: TransactionListItem[]) => {
  const items = lines.filter((l) => l.sale_type !== "Tender" && l.sale_type !== "Description");
  const subtotal = items.reduce((s, l) => s + (l.net_sales ?? 0), 0);
  const tax = items.reduce((s, l) => s + (l.total_rounded_tax ?? 0), 0);
  const exceptions = items.filter(isExceptionReceiptLine);
  return {
    subtotal,
    tax,
    total: subtotal + tax,
    tenders: lines.filter((l) => l.sale_type === "Tender"),
    itemCount: items.length,
    exceptionCount: exceptions.length,
    exceptionAmount: Math.abs(exceptions.reduce((s, l) => s + (l.net_sales ?? 0), 0)),
  };
};
