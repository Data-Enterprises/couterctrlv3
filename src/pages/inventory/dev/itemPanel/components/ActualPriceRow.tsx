// Hooks
import { useState } from "react";

// Utils
import { formatCurrency2, formatDate } from "../../../../../utils";
import { ACT_COLS, fmtQty, transactionLabel, TXN_COLS } from "../../utils";

// Interfaces
import type { ActualPricePoint } from "../../../../../utils/pricePoints";
import type { TransactionListItem } from "../../../../../interfaces";

// Components
import { ChevronRightIcon, ChevronDownIcon } from "@heroicons/react/20/solid";
import SkeletonRows from "../../../../../components-dev/skeleton/SkeletonRows";

interface ActualPriceRowProps {
  point: ActualPricePoint;
  /** The price the suggestion band is naming. Tinted so the two tie together. */
  isBest?: boolean;
  /** The receipt lines at this price, or null while they have not been read. */
  lines: TransactionListItem[] | null;
  receiptsLoading: boolean;
  receiptsError: string | null;
  /** Read the item's receipts. Called on every open; a no-op once they are in. */
  onOpen: () => void;
}

/**
 * One actual price point, and the receipts behind it on demand. Shared by the
 * exact and averaged tables. The server's price table counts receipts but
 * doesn't list them, so `onOpen` reads them and `lines` stays null until in.
 */
const ActualPriceRow = ({
  point,
  isBest = false,
  lines,
  receiptsLoading,
  receiptsError,
  onOpen,
}: ActualPriceRowProps) => {
  const [open, setOpen] = useState(false);

  return (
    <div>
      <div
        className={`grid px-1 py-2 text-[13px] border-b border-line_faint ${isBest ? "bg-row_selected" : "even:bg-row_stripe"}`}
        style={{ gridTemplateColumns: ACT_COLS }}
      >
        <span
          className={`tabular-nums ${isBest ? "text-content font-medium" : "text-content"}`}
        >
          {formatCurrency2(point.price)}
        </span>
        <span className="text-content/95">{point.priceType}</span>

        {/* The count is the control — it's the number you'd point at when
            asking "which nineteen?". */}
        <button
          onClick={() => {
            if (!open) onOpen();
            setOpen((v) => !v);
          }}
          className="flex items-center justify-end gap-0.5 text-right tabular-nums text-brand_navy hover:text-brand_navy_hover hover:underline transition-colors"
          title={open ? "Hide transactions" : "Show transactions"}
          aria-expanded={open}
        >
          {open ? (
            <ChevronDownIcon className="w-3 h-3 flex-shrink-0" />
          ) : (
            <ChevronRightIcon className="w-3 h-3 flex-shrink-0" />
          )}
          {point.trans}
        </button>

        <span className="text-right tabular-nums text-content">
          {fmtQty(point.qty)}
        </span>
        <span
          className={`text-right tabular-nums font-medium ${point.marginPct < 0 ? "text-delta_negative_text" : "text-delta_positive_text"}`}
        >
          {point.marginPct.toFixed(1)}%
        </span>
        <span className="text-right tabular-nums text-content">
          {point.daysSeen}
        </span>
        <span className="text-right tabular-nums text-content">
          {formatCurrency2(point.sales)}
        </span>
      </div>

      {open && (
        <div className="bg-brand_navy/[0.03] border-b border-line_hair pl-5 pr-2 py-1.5">
          <div
            className="grid py-1 text-[10px] font-medium uppercase tracking-wide text-content/95"
            style={{ gridTemplateColumns: TXN_COLS }}
          >
            <span>Date</span>
            <span>Transaction</span>
            <span>Cashier</span>
            <span className="text-right">Qty</span>
            <span className="text-right">Amount</span>
          </div>
          {lines === null &&
            (!receiptsError && receiptsLoading ? (
              <SkeletonRows label="Reading the receipts" rows={3} figures={2} />
            ) : (
              <div className="py-1.5 text-[12.5px] text-content/95">
                {receiptsError
                  ? `Could not read the receipts: ${receiptsError}`
                  : "Not read yet."}
              </div>
            ))}
          {lines !== null && lines.length === 0 && (
            <div className="py-1.5 text-[12.5px] text-content/95">
              No receipt line matched this price exactly.
            </div>
          )}
          {(lines ?? []).map((t) => (
            <div
              key={`${t.sale_id}-${t.line_number}`}
              className="grid py-1 text-[13px]"
              style={{ gridTemplateColumns: TXN_COLS }}
            >
              <span className="text-content tabular-nums">
                {formatDate(t.sale_date)}
              </span>
              <span className="text-content/95 tabular-nums truncate pr-2">
                {transactionLabel(t.sale_id)}
                {t.terminal ? ` · T${t.terminal}` : ""}
              </span>
              <span
                className="text-content/95 truncate pr-2"
                title={t.cashier_name}
              >
                {t.cashier_name || t.cashier_number}
              </span>
              {/* Pounds on a weighed line: the quantity on a random-weight
                  pack is 1, which says nothing about what it was priced on. */}
              <span className="text-right tabular-nums text-content">
                {t.weight ? `${t.weight.toFixed(2)} lb` : fmtQty(t.qty ?? 1)}
              </span>
              <span className="text-right tabular-nums text-content font-medium">
                {formatCurrency2(t.net_sales)}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ActualPriceRow;
