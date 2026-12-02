// Utils
import { formatCurrency2 } from "../../../../../../utils";
import { clockOfLine } from "../../../../../../utils/exceptionLines";
import { isExceptionReceiptLine, receiptTotals } from "../../utils";

// Interfaces
import type { ReactNode } from "react";
import type { TransactionListItem } from "../../../../../../interfaces";

// Components
import ReceiptLine from "./ReceiptLine";

interface ReceiptPaperProps {
  lines: TransactionListItem[];
  /** The store's name as the page shows it. */
  storeName: string;
  /** The transaction number a register prints. */
  number: string;
  /** The sale's date, mm/dd/yyyy, and its short weekday. */
  date: string;
  day: string;
  /** Email, CSV and close, at the top right beside the store. */
  actions: ReactNode;
}

/** The whole transaction, read like a printed receipt across the rail: the store at the top left beside the buttons, the trans
 *  number, date, time, lane and cashier as labelled lines, then every line with the exceptions highlighted. */
const ReceiptPaper = ({ lines, storeName, number, date, day, actions }: ReceiptPaperProps) => {
  const first = lines[0];
  const t = receiptTotals(lines);
  const items = lines.filter((l) => l.sale_type !== "Tender" && l.sale_type !== "Description");
  const address = [first?.store_address, first?.store_city].filter(Boolean).join(", ");
  const start = first ? clockOfLine(first) : "";
  const end = first ? clockOfLine({ sale_start_time: first.sale_end_time }) : "";

  return (
    <div className="px-6 py-5 flex flex-col gap-3 font-mono text-[12.5px] leading-relaxed text-content">
      <div className="flex items-start gap-3">
        <div className="flex-1 min-w-0 flex flex-col">
          <span className="text-[14px] font-bold">{storeName}</span>
          {address && <span>{address}</span>}
        </div>
        {actions}
      </div>
      <dl className="grid grid-cols-[max-content_minmax(0,1fr)] gap-x-3.5">
        <dt className="font-medium">Trans</dt>
        <dd>{number}</dd>
        <dt className="font-medium">Date</dt>
        <dd>
          {date} {day}
        </dd>
        <dt className="font-medium">Time</dt>
        <dd>
          {start || "—"}
          {start && end ? ` – ${end}` : ""}
        </dd>
        <dt className="font-medium">Lane</dt>
        <dd>{String(first?.terminal ?? "").trim() || "—"}</dd>
        <dt className="font-medium">Cashier</dt>
        <dd>{first?.cashier_name || "—"}</dd>
      </dl>
      <div className="border-t border-dashed border-row_selected_border" />
      <div className="flex flex-col gap-1.5">
        {items.map((l) => (
          <ReceiptLine key={l.line_number} line={l} isException={isExceptionReceiptLine(l)} />
        ))}
      </div>
      <div className="border-t border-dashed border-row_selected_border" />
      <div className="flex flex-col gap-0.5">
        <span className="flex">
          <span className="flex-1">Subtotal</span>
          <span>{formatCurrency2(t.subtotal)}</span>
        </span>
        <span className="flex">
          <span className="flex-1">Tax</span>
          <span>{formatCurrency2(t.tax)}</span>
        </span>
        <span className="flex text-[14px] font-bold pt-1">
          <span className="flex-1">Total</span>
          <span>{formatCurrency2(t.total)}</span>
        </span>
        {t.tenders.map((l) => (
          <span key={l.line_number} className="flex">
            <span className="flex-1">{l.product_description || "Tender"}</span>
            <span>{formatCurrency2(l.net_sales ?? 0)}</span>
          </span>
        ))}
      </div>
      <div className="border-t border-dashed border-row_selected_border" />
      <div className="text-center text-[11.5px]">
        {t.exceptionCount} of {t.itemCount} lines are exceptions | {formatCurrency2(t.exceptionAmount)}
      </div>
    </div>
  );
};

export default ReceiptPaper;
