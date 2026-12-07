// Hooks
import { useMemo, useState } from "react";
import { useAppDispatch } from "../../../../../hooks";
import { useLossPreventionCtx } from "../../hooks";
import { useNotebookExit } from "../hooks";

// Redux
import { setInvestigation } from "../../../../../features/dev/devLossPreventionSlice";

// Utils
import { downloadCsv, rowsToCsv } from "../../../../../utils/csvExport";
import { weekLabelOf } from "../../utils/days";
import { DISCLAIMER, fileSafe } from "../../utils/csv";
import { typeLabel } from "../../utils/lines";
import { RECEIPT_HEAD, receiptCsvRows } from "../utils/csv";
import { evidenceCsv } from "../utils/evidence";
import { cashierFacts } from "./utils/facts";
import { cashierHandoff } from "./utils/handoff";
import { cashierSummary } from "./utils/summary";
import { cashierWhat } from "./utils/what";
import { cashierWhen } from "./utils/when";

// Interfaces
import type { ExceptionLine } from "../../../../../api/exceptionLines";
import type { ReceiptRef } from "../../interfaces";
import type { InvestigationData } from "../interfaces";

// Components
import NotebookHeader from "../../../../../components-dev/notebook/NotebookHeader";
import NotebookTabs from "../../../../../components-dev/notebook/NotebookTabs";
import ReceiptRail from "../../receipt/ReceiptRail";
import BoardView from "../components/BoardView";

interface CashierNotebookProps {
  data: InvestigationData;
  cashier: string;
  name: string;
  history: ExceptionLine[];
  /** Back to the store investigation this was opened from, when it was. */
  fromStore: boolean;
  waiting: string | null;
}

/**
 * The cashier investigation: a starting point for correcting behaviour. Whether this cashier's pattern differs from
 * their own usual and from their colleagues', when and where it happens, and what to talk through. Never an accusation.
 */
const CashierNotebook = ({ data, cashier, name, history, fromStore, waiting }: CashierNotebookProps) => {
  const dispatch = useAppDispatch();
  const ctx = useLossPreventionCtx();
  const [tab, setTab] = useState<"summary" | "when" | "what" | "handoff">("summary");
  const [receipt, setReceipt] = useState<ReceiptRef | null>(null);
  // Escape closes an open receipt first.
  const closeReceipt = () => {
    if (!receipt) return false;
    setReceipt(null);
    return true;
  };
  const { leaving, close } = useNotebookExit(() => dispatch(setInvestigation(fromStore ? { kind: "store", type: data.type } : null)), closeReceipt);

  const facts = useMemo(() => cashierFacts(data, cashier, name, history), [data, cashier, name, history]);
  const summary = useMemo(() => cashierSummary(facts), [facts]);
  const when = useMemo(() => cashierWhen(facts), [facts]);
  const what = useMemo(() => cashierWhat(facts), [facts]);
  const handoff = useMemo(() => cashierHandoff(facts, summary.checks ?? [], ctx.params.lpEnd), [facts, summary, ctx.params.lpEnd]);
  const board = tab === "summary" ? summary : tab === "when" ? when : tab === "what" ? what : handoff;
  const lists = handoff.rows.filter((r) => r.mark !== "grey").length;

  const go = (target: string) => {
    if (target === "when") setTab("when");
  };
  const week = weekLabelOf(ctx.params.lpStart, ctx.params.lpEnd);
  const fileBase = `investigation_${data.mine.short}_${fileSafe(name)}_${fileSafe(data.type)}_${ctx.params.lpEnd}`;
  const exportReceipts = () =>
    downloadCsv(rowsToCsv(RECEIPT_HEAD, [...receiptCsvRows(facts.own, facts.around), [DISCLAIMER]]), `${fileBase}.csv`);
  const exportEvidence = () =>
    downloadCsv(
      evidenceCsv(
        [`Cashier | ${typeLabel(data.type)} | ${week}`, `${name} | ${data.mine.name}`],
        [
          { title: "Summary", board: summary },
          { title: "When", board: when },
          { title: "Where and what", board: what },
          { title: "Hand-off", board: handoff },
        ],
      ),
      `${fileBase}_evidence.csv`,
    );

  return (
    <div className={`h-full cc-panel shadow-card-sm ${leaving ? "animate-nb-leave" : ""}`}>
      <NotebookHeader
        crumbs={["Cashier", typeLabel(data.type)]}
        dates={week}
        backTitle={fromStore ? "Back to the store investigation" : "Back to the cashiers"}
        centre={
          <span className="flex items-center gap-2 min-w-0 justify-self-center text-[13px]">
            <span className="font-bold text-custom-white truncate">{name}</span>
            <span className="flex-shrink-0 text-custom-white/95">|</span>
            <span className="cc-navy-title truncate">{data.mine.name}</span>
          </span>
        }
        waiting={waiting ? <span className="hidden lg:inline text-[11.5px] text-custom-white/95">{waiting}</span> : undefined}
        exportDisabled={facts.own.length === 0}
        exports={[
          { label: "The evidence", what: "Every step's finding, checks and figures", onPick: exportEvidence },
          { label: "The receipts", what: "Every one of their receipts in the investigation", onPick: exportReceipts },
        ]}
        helpPage="loss-prevention"
        onBack={close}
      />
      <NotebookTabs
        tab={tab}
        onTab={setTab}
        steps={[
          { key: "summary", title: "Summary", answer: (summary.checks ?? []).filter((c) => c.state === "look").map((c) => c.q.replace(/\?$/, "")).slice(0, 2).join(" | ") || "Near their usual" },
          { key: "when", title: "When", answer: when.rows[1] ? `${when.rows[1].label}, ${when.rows[1].detail.split(" | ")[0]}` : "No window stands out" },
          { key: "what", title: "Where and what", answer: what.rows.filter((r) => r.mark !== "grey").map((r) => r.detail).join(", ") || "Nothing stands out" },
          { key: "handoff", title: "Hand-off", answer: lists ? `${handoff.fig} on ${lists} ${lists === 1 ? "list" : "lists"}` : "No lists" },
        ]}
      />
      <div className="relative flex-1 min-h-0 flex flex-col">
        <BoardView key={tab} board={board} onReceipt={setReceipt} onGo={go} />
        {receipt && <ReceiptRail key={receipt.saleId} receipt={receipt} storeId={data.mine.storeid} storeName={data.mine.name} onClose={() => setReceipt(null)} />}
      </div>
    </div>
  );
};

export default CashierNotebook;
