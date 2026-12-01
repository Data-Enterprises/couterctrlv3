// Utils
import { formatCurrency2 } from "../../../../../../utils";

// Interfaces
import type { TransactionListItem } from "../../../../../../interfaces";

interface ReceiptLineProps {
  line: TransactionListItem;
  /** One of the exceptions, highlighted on the receipt. */
  isException: boolean;
}

/** One receipt line, the way a receipt prints it: quantity and item with its amount, the UPC and its type beneath. */
const ReceiptLine = ({ line, isException }: ReceiptLineProps) => (
  <div className={`flex flex-col gap-px px-2 py-1.5 -mx-2 rounded ${isException ? "bg-delta_negative_bg text-delta_negative_text" : "text-content"}`}>
    <span className="flex items-baseline gap-2">
      <span className="flex-1 min-w-0">
        {Math.abs(Math.round(line.qty ?? 0)) || 1} x {line.product_description}
      </span>
      <span className="font-bold">{formatCurrency2(line.net_sales ?? 0)}</span>
    </span>
    <span className="flex items-center gap-2 text-[11px]">
      <span className="flex-1">{line.product_code}</span>
      <span
        className={`text-[10px] font-bold uppercase tracking-wide px-1.5 rounded ${
          isException ? "bg-delta_negative_text text-custom-white" : "bg-fill_muted text-content"
        }`}
      >
        {line.sale_type}
      </span>
    </span>
  </div>
);

export default ReceiptLine;
