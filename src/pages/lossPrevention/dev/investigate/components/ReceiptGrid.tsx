// Hooks
import { useMemo, useState } from "react";

// Utils
import { laneLabel } from "../../../../../utils/exceptionLines";
import { count, hourText, money } from "../utils";
import { GRID_COLS, gridOptions } from "../utils/grid";
import { TAG_CLASS } from "../utils/cells";

// Interfaces
import type { ReceiptRef } from "../../interfaces";
import type { GridRow } from "../interfaces";

// Components
import SelectFilter from "../../../../../components-dev/filters/SelectFilter";

interface ReceiptGridProps {
  rows: GridRow[];
  showCashier: boolean;
  note?: string;
  onReceipt: (r: ReceiptRef) => void;
}

/** Every receipt of the type in one list, filtered by cashier, lane, hour, item and what came around it; a row opens its receipt. */
const ReceiptGrid = ({ rows, showCashier, note, onReceipt }: ReceiptGridProps) => {
  const [cashier, setCashier] = useState<string>("");
  const [lane, setLane] = useState<string>("");
  const [hour, setHour] = useState<string>("");
  const [item, setItem] = useState<string>("");
  const [around, setAround] = useState<string>("");
  const opts = useMemo(() => gridOptions(rows), [rows]);
  const shown = rows.filter(
    (r) =>
      (!cashier || r.cashier === cashier) &&
      (!lane || r.lane === lane) &&
      (!hour || String(r.hour) === hour) &&
      (!item || r.item === item) &&
      (!around || (around === "any" ? !!r.around : r.around?.t === around)),
  );
  const cols = showCashier ? GRID_COLS.withCashier : GRID_COLS.plain;

  return (
    <div className="flex flex-col min-w-0 min-h-0 flex-1">
      <div className="flex items-center gap-1.5 flex-wrap mb-2">
        {showCashier && (
          <SelectFilter options={opts.cashiers} value={cashier} onChange={setCashier} placeholder="All cashiers" className="w-[140px]" />
        )}
        <SelectFilter options={opts.lanes.map((l) => ({ label: laneLabel(l), value: l }))} value={lane} onChange={setLane} placeholder="All lanes" className="w-[110px]" />
        <SelectFilter options={opts.hours.map((h) => ({ label: hourText(h), value: String(h) }))} value={hour} onChange={setHour} placeholder="All hours" className="w-[110px]" />
        <SelectFilter options={opts.items.map((i) => ({ label: i, value: i }))} value={item} onChange={setItem} placeholder="All items" className="w-[160px]" />
        <SelectFilter options={[{ label: "Anything around it", value: "any" }, ...opts.around.map((a) => ({ label: a, value: a }))]} value={around} onChange={setAround} placeholder="Around it" className="w-[150px]" />
        <span className="ml-auto text-[12px] text-content/95 tabular-nums">
          {count(shown.length)} of {count(rows.length)} receipts
        </span>
      </div>
      <div className="cc-scroll">
        <div className={`sticky top-0 bg-custom-white grid ${cols} gap-x-3 pb-1 border-b border-brand_navy/15 cc-caps text-[10px]`}>
          <span>When</span>
          <span>Lane</span>
          {showCashier && <span>Cashier</span>}
          <span>Item</span>
          <span>Around it</span>
          <span className="text-right">Amount</span>
        </div>
        {shown.map((r) => (
          <button
            key={r.receipt.saleId}
            type="button"
            onClick={() => onReceipt(r.receipt)}
            title="Open the receipt"
            className={`w-full text-left grid ${cols} gap-x-3 items-center py-1.5 border-b border-line_hair even:bg-row_stripe hover:bg-fill_soft`}
          >
            <span className="text-[12px] text-content tabular-nums whitespace-nowrap">{r.when}</span>
            <span className="text-[12px] text-content">{r.lane}</span>
            {showCashier && <span className="text-[12px] text-content truncate">{r.cashierName}</span>}
            <span className="text-[12px] text-content truncate">{r.item}</span>
            <span className="min-w-0 truncate">{r.around ? <span className={`cc-tag text-[11px] ${TAG_CLASS[r.around.tag]}`}>{r.around.t}</span> : <span className="text-[12px] text-content">{"—"}</span>}</span>
            <span className="text-right text-[12px] font-semibold text-content tabular-nums">{money(r.amount)}</span>
          </button>
        ))}
      </div>
      {note && <p className="mt-2 text-[12px] leading-snug text-content/95">{note}</p>}
    </div>
  );
};

export default ReceiptGrid;
