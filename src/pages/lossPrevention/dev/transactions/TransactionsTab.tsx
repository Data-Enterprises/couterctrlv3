// Hooks
import { useMemo, useState } from "react";
import { useAppDispatch } from "../../../../hooks";
import { useLossPreventionCtx } from "../hooks";
import { useOpenStore } from "../hooks/store";

// Redux
import { setTxFilters } from "../../../../features/dev/devLossPreventionSlice";

// Utils
import { PERF_SORT_HEADER } from "../../../../components-dev/utils";
import { transactionFlags } from "../utils/signals";
import { filterTxRows, txRowsOf } from "../utils/rows";
import { TX_COLS } from "./utils";

// Interfaces
import type { TxRow as TxRowData } from "../interfaces";

// Components
import EmptyPrompt from "../../../../components-dev/EmptyPrompt";
import TxRow from "./components/TxRow";
import TxToolbar from "./components/TxToolbar";
import ReceiptRail from "../receipt/ReceiptRail";

/** The Transactions tab: every exception transaction this week, flagged ones first, filtered by type, cashier, lane or flag; a row opens its receipt. */
const TransactionsTab = () => {
  const dispatch = useAppDispatch();
  const ctx = useLossPreventionCtx();
  const { scopedWeek, usual, signal } = useOpenStore();
  const [open, setOpen] = useState<TxRowData | null>(null);

  const rows = useMemo(() => txRowsOf(scopedWeek, transactionFlags(scopedWeek, usual)), [scopedWeek, usual]);
  const visible = filterTxRows(rows, ctx.txFilters);
  const types = useMemo(
    () => [...new Set(rows.map((r) => r.type))].sort().map((type) => ({ type, count: rows.filter((r) => r.type === type).length })),
    [rows],
  );
  const cashiers = useMemo(() => [...new Map(rows.map((r) => [r.cashierKey, r.cashier])).entries()].map(([key, label]) => ({ key, label })), [rows]);
  const lanes = useMemo(() => [...new Map(rows.map((r) => [r.laneKey, r.lane])).entries()].map(([key, label]) => ({ key, label })), [rows]);
  const flagged = rows.filter((r) => r.flag).length;

  if (!rows.length) return <EmptyPrompt title="No exceptions" description="Nothing for this type in this week" />;

  return (
    <div className="flex-1 min-h-0 flex flex-col">
      <TxToolbar types={types} total={rows.length} cashiers={cashiers} lanes={lanes} />
      <div className="grid gap-2 px-3 py-1.5 bg-fill_soft border-b border-line_hair flex-shrink-0" style={{ gridTemplateColumns: TX_COLS }}>
        {["Flag", "Trans ID", "When", "Lane", "Cashier", "Type", "Qty", "Amount"].map((h) => (
          <span key={h} className={`${PERF_SORT_HEADER} ${h === "Qty" || h === "Amount" ? "text-right" : ""}`}>
            {h}
          </span>
        ))}
      </div>
      <div className="cc-scroll">
        {visible.map((r) => (
          <TxRow key={r.saleId} row={r} selected={open?.saleId === r.saleId} onOpen={setOpen} />
        ))}
        {!visible.length && (
          <div className="px-3 py-6 flex flex-col items-center gap-1.5 text-[12px] text-content">
            <span>{ctx.txFilters.flaggedOnly ? "Nothing here is flagged." : "Nothing matches these filters."}</span>
            {ctx.txFilters.flaggedOnly && (
              <button onClick={() => dispatch(setTxFilters({ flaggedOnly: false }))} className="text-[12px] font-semibold text-brand_navy_hover hover:underline">
                Show unflagged too
              </button>
            )}
          </div>
        )}
      </div>
      <div className="flex items-center gap-2 px-3 py-2 border-t border-line_hair text-[11.5px] text-content/95 flex-shrink-0">
        <span className="flex-1">
          {flagged} flagged of {rows.length} | flagged first, then biggest
        </span>
        {(ctx.txFilters.cashier || ctx.txFilters.lane) && (
          <button onClick={() => dispatch(setTxFilters({ cashier: null, lane: null }))} className="cc-muted-link text-[11.5px]">
            Clear the cashier and lane
          </button>
        )}
      </div>
      {open && (
        <ReceiptRail receipt={open} storeId={ctx.selectedStoreId} storeName={signal?.label ?? ""} onClose={() => setOpen(null)} />
      )}
    </div>
  );
};

export default TransactionsTab;
