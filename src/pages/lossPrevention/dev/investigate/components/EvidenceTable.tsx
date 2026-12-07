// Utils
import { TABLE_COLS, type TableCols } from "../utils";
import { cellText, TAG_CLASS } from "../utils/cells";

// Interfaces
import type { ReceiptRef } from "../../interfaces";
import type { BoardAction, TableRow } from "../interfaces";

// Components
import ActionButtons from "./ActionButtons";

interface EvidenceTableProps {
  title?: string;
  boxed?: boolean;
  cols: TableCols;
  head: string[];
  right: number[];
  rows: TableRow[];
  note?: string;
  actions?: BoardAction[];
  onReceipt: (r: ReceiptRef) => void;
  onGo: (go: string) => void;
}

/** A table: its heading and buttons, the rows (a receipt row opens its receipt), a total line, and a note. */
const EvidenceTable = ({ title, boxed, cols, head, right, rows, note, actions, onReceipt, onGo }: EvidenceTableProps) => (
  <div className="flex flex-col min-w-0 min-h-0">
    {(title || actions) && (
      <div className="flex items-center gap-3 mb-2 flex-wrap">
        {title && <span className="cc-caps text-[10px]">{title}</span>}
        {actions && (
          <span className="ml-auto">
            <ActionButtons actions={actions} onGo={onGo} />
          </span>
        )}
      </div>
    )}
    <div className={boxed ? "rounded-md bg-bkg px-3 py-2 min-h-0 overflow-y-auto thin-scrollbar" : "min-h-0 overflow-y-auto thin-scrollbar"}>
      <div className={`grid ${TABLE_COLS[cols]} gap-x-3 pb-1 border-b border-brand_navy/15 cc-caps text-[10px]`}>
        {head.map((h, i) => (
          <span key={i} className={right.includes(i) ? "text-right" : ""}>
            {h}
          </span>
        ))}
      </div>
      {rows.map((r, ri) => {
        const cells = r.cells.map((c, i) => {
          const t = cellText(c);
          const cls = `${right.includes(i) ? "text-right tabular-nums" : ""} min-w-0 truncate text-[12px] ${
            typeof c !== "string" && c.hot ? "font-bold text-delta_negative_text" : typeof c !== "string" && c.b ? "font-semibold text-content" : "text-content"
          }`;
          return (
            <span key={i} className={cls}>
              {typeof c !== "string" && c.tag ? <span className={`cc-tag text-[11px] ${TAG_CLASS[c.tag]}`}>{t}</span> : t}
            </span>
          );
        });
        const line = `grid ${TABLE_COLS[cols]} gap-x-3 items-center py-1.5 ${r.total ? "border-t border-brand_navy/15 font-bold" : "border-b border-line_hair last:border-b-0"}`;
        return r.receipt ? (
          <button key={ri} type="button" onClick={() => onReceipt(r.receipt!)} title="Open the receipt" className={`${line} w-full text-left hover:bg-fill_soft`}>
            {cells}
          </button>
        ) : (
          <div key={ri} className={line}>
            {cells}
          </div>
        );
      })}
    </div>
    {note && <p className="mt-2 text-[12px] leading-snug text-content/95">{note}</p>}
  </div>
);

export default EvidenceTable;
