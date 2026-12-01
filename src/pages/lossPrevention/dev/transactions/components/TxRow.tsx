// Hooks
import { memo } from "react";

// Utils
import { formatCurrency2 } from "../../../../../utils";
import { FLAG_LABEL, TX_COLS } from "../utils";

// Interfaces
import type { TxRow as TxRowData } from "../interfaces";

interface TxRowProps {
  row: TxRowData;
  selected: boolean;
  onOpen: (row: TxRowData) => void;
}

/** One exception transaction: its flag, sale number, when, lane, cashier, type and total. Clicking it opens the receipt. */
const TxRow = ({ row, selected, onOpen }: TxRowProps) => (
  <button
    onClick={() => onOpen(row)}
    className={`w-full grid items-center gap-2 px-3 py-2 text-left text-[12px] text-content border-l-2 border-b border-b-line_faint transition-colors ${
      selected ? "cc-row-selected" : "border-transparent hover:bg-fill_soft"
    }`}
    style={{ gridTemplateColumns: TX_COLS }}
  >
    <span>
      {row.flag && (
        <span className="text-[10.5px] font-semibold px-1.5 py-0.5 rounded bg-severity_watch_bg text-severity_watch_text whitespace-nowrap">
          {FLAG_LABEL[row.flag]}
        </span>
      )}
    </span>
    <span className="font-semibold text-brand_navy_hover underline">{row.number}</span>
    <span className="truncate">{row.when}</span>
    <span className="truncate">{row.lane}</span>
    <span className="truncate">{row.cashier}</span>
    <span className="truncate">{row.type}</span>
    <span className="text-right font-semibold">{formatCurrency2(row.total)}</span>
  </button>
);

export default memo(TxRow);
