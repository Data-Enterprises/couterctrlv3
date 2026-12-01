// Utils
import { formatCurrency2 } from "../../../../../../utils";
import { clockOfLine, laneLabel } from "../../../../../../utils/exceptionLines";
import { isExceptionReceiptLine, receiptTotals } from "../../utils";

// Interfaces
import type { TransactionListItem } from "../../../../../../interfaces";

// Components
import ReceiptLine from "./ReceiptLine";

interface ReceiptPaperProps {
  lines: TransactionListItem[];
  /** The store's name as the page shows it. */
  storeName: string;
  when: string;
}

/** The whole transaction, read like a printed receipt, with the exception lines highlighted. */
const ReceiptPaper = ({ lines, storeName, when }: ReceiptPaperProps) => {
  const first = lines[0];
  const t = receiptTotals(lines);
  const items = lines.filter((l) => l.sale_type !== "Tender" && l.sale_type !== "Description");
  const address = [first?.store_address, first?.store_city].filter(Boolean).join(", ");
  const end = first ? clockOfLine({ sale_start_time: first.sale_end_time }) : "";

  return (
    <div className="w-[396px] max-w-full bg-brand_paper rounded shadow-card px-6 py-5 flex flex-col gap-3 font-mono text-[12.5px] leading-relaxed text-content">
      <div className="flex flex-col items-center text-center">
        <span className="text-[14px] font-bold">{storeName}</span>
        {address && <span>{address}</span>}
        <span>
          {when}
          {end ? ` – ${end}` : ""}
        </span>
        {first && (
          <span>
            {laneLabel(String(first.terminal ?? "").trim())} | Cashier {first.cashier_name}
          </span>
        )}
      </div>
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
