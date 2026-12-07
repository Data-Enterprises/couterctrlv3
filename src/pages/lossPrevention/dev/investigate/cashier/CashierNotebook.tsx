// Hooks
import { useMemo, useState } from "react";
import { useAppDispatch } from "../../../../../hooks";
import { useLossPreventionCtx } from "../../hooks";
import { useNotebookExit } from "../hooks";

// Redux
import { setInvestigation } from "../../../../../features/dev/devLossPreventionSlice";

// Utils
import { weekLabelOf } from "../../utils/days";
import { typeLabel } from "../../utils/lines";
import { receiptCsvRows } from "../utils/csv";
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
import InvestigationExportModal from "../export/InvestigationExportModal";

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
  const [exportOpen, setExportOpen] = useState<boolean>(false);
  // Escape closes the export window or an open receipt before it leaves.
  const closeOpen = () => {
    if (!exportOpen && !receipt) return false;
    if (exportOpen) setExportOpen(false);
    else setReceipt(null);
    return true;
  };
  const { leaving, close } = useNotebookExit(() => dispatch(setInvestigation(fromStore ? { kind: "store", type: data.type } : null)), closeOpen);

  const facts = useMemo(() => cashierFacts(data, cashier, name, history), [data, cashier, name, history]);
  const summary = useMemo(() => cashierSummary(facts), [facts]);
  const when = useMemo(() => cashierWhen(facts), [facts]);
  const what = useMemo(() => cashierWhat(facts), [facts]);
  const handoff = useMemo(() => cashierHandoff(facts, summary.checks ?? [], ctx.params.lpEnd), [facts, summary, ctx.params.lpEnd]);
  const exportRows = useMemo(() => receiptCsvRows(facts.own, facts.around), [facts]);
  const exportLines = useMemo(() => facts.own.flatMap((e) => e.lines), [facts]);
  const board = tab === "summary" ? summary : tab === "when" ? when : tab === "what" ? what : handoff;
  const lists = handoff.rows.filter((r) => r.mark !== "grey").length;

  const go = (target: string) => {
    if (target === "when") setTab("when");
  };
  const week = weekLabelOf(ctx.params.lpStart, ctx.params.lpEnd);

  return (
    <div className={`h-full cc-panel shadow-card-sm ${leaving ? "animate-nb-leave" : ""}`}>
      <NotebookHeader
        crumbs={["Cashier", typeLabel(data.type)]}
        dates={week}
        backTitle={fromStore ? "Back to the store investigation" : "Back to the cashiers"}
        centre={
          <span className="flex items-center gap-2 min-w-0 justify-self-center text-[13px]">
            <span className="w-2.5 h-2.5 rounded-full bg-store_open flex-shrink-0" />
            <span className="font-bold text-custom-white truncate">{name}</span>
            <span className="flex-shrink-0 text-custom-white/95">|</span>
            <span className="cc-navy-title truncate">{data.mine.name}</span>
          </span>
        }
        waiting={waiting ? <span className="hidden lg:inline text-[11.5px] text-custom-white/95">{waiting}</span> : undefined}
        exportDisabled={facts.own.length === 0}
        exportTitle="Export this investigation"
        helpPage="loss-prevention"
        onBack={close}
        onExport={() => setExportOpen(true)}
      />
      <NotebookTabs
        tab={tab}
        onTab={setTab}
        steps={[
          { key: "summary", title: "Summary", answer: (summary.checks ?? []).filter((c) => c.state === "look").map((c) => c.flag).slice(0, 2).join(" | ") || "Nothing stands out" },
          { key: "when", title: "When", answer: when.rows[1] ? `${when.rows[1].label}, ${when.rows[1].detail.split(" | ")[0]}` : "No window stands out" },
          { key: "what", title: "Where and what", answer: what.rows.filter((r) => r.mark !== "grey").map((r) => r.detail).join(", ") || "Nothing stands out" },
          { key: "handoff", title: "Hand-off", answer: lists ? `${handoff.fig} on ${lists} ${lists === 1 ? "list" : "lists"}` : "No lists" },
        ]}
      />
      <div className="relative flex-1 min-h-0 flex flex-col">
        <BoardView key={tab} board={board} onReceipt={setReceipt} onGo={go} />
        {receipt && <ReceiptRail key={receipt.saleId} receipt={receipt} storeId={data.mine.storeid} storeName={data.mine.name} onClose={() => setReceipt(null)} />}
      </div>
      {exportOpen && (
        <InvestigationExportModal
          kind="cashier"
          type={data.type}
          who={`${name} | ${data.mine.name}`}
          fileWho={`${data.mine.short} ${name}`}
          boards={{ summary, when, what, handoff }}
          receipts={exportRows}
          lines={exportLines}
          onClose={() => setExportOpen(false)}
        />
      )}
    </div>
  );
};

export default CashierNotebook;
