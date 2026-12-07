// Hooks
import { useMemo, useState } from "react";
import { useAppDispatch } from "../../../../../hooks";
import { useLossPreventionCtx } from "../../hooks";
import { useNotebookExit, useStoreInputs } from "../hooks";

// Redux
import { setInvestigation } from "../../../../../features/dev/devLossPreventionSlice";

// Utils
import { downloadCsv, rowsToCsv } from "../../../../../utils/csvExport";
import { weekLabelOf } from "../../utils/days";
import { DISCLAIMER, fileSafe } from "../../utils/csv";
import { typeLabel } from "../../utils/lines";
import { many } from "../utils";
import { evidenceCsv } from "../export/utils/evidence";
import { RECEIPT_HEAD, receiptCsvRows } from "../utils/csv";
import { storeFacts } from "./utils/facts";
import { storeHandoff } from "./utils/handoff";
import { storeReceipts } from "./utils/receipts";
import { storeSummary } from "./utils/summary";
import { storeWhere } from "./utils/where";

// Interfaces
import type { ReceiptRef } from "../../interfaces";
import type { InvestigationData } from "../interfaces";

// Components
import NotebookHeader from "../../../../../components-dev/notebook/NotebookHeader";
import NotebookPair from "../../../../../components-dev/notebook/NotebookPair";
import NotebookTabs from "../../../../../components-dev/notebook/NotebookTabs";
import ReceiptRail from "../../receipt/ReceiptRail";
import BoardView from "../components/BoardView";

interface StoreNotebookProps {
  data: InvestigationData;
  /** Paid outs still being read, so money after a void may still grow. */
  waiting: boolean;
}

/**
 * The store vs store investigation: why the open store rang more of one type than the counterpart, with the
 * counterpart as normal. Summary, Where, Receipts and Hand-off, as Sales Investigate's steps.
 */
const StoreNotebook = ({ data, waiting }: StoreNotebookProps) => {
  const dispatch = useAppDispatch();
  const ctx = useLossPreventionCtx();
  const inputs = useStoreInputs();
  const [tab, setTab] = useState<"summary" | "where" | "receipts" | "handoff">("summary");
  const [receipt, setReceipt] = useState<ReceiptRef | null>(null);
  // Escape closes an open receipt first.
  const closeReceipt = () => {
    if (!receipt) return false;
    setReceipt(null);
    return true;
  };
  const { leaving, close } = useNotebookExit(() => dispatch(setInvestigation(null)), closeReceipt);

  const facts = useMemo(() => storeFacts(data), [data]);
  const summary = useMemo(() => storeSummary(facts, inputs), [facts, inputs]);
  const where = useMemo(() => storeWhere(facts), [facts]);
  const receipts = useMemo(() => storeReceipts(facts), [facts]);
  const handoff = useMemo(() => storeHandoff(facts, summary.checks ?? [], ctx.params.lpEnd), [facts, summary, ctx.params.lpEnd]);
  const board = tab === "summary" ? summary : tab === "where" ? where : tab === "receipts" ? receipts : handoff;
  const lists = handoff.rows.filter((r) => r.mark !== "grey" && r.key !== "noone").length;

  const go = (target: string) => {
    if (target === "receipts") setTab("receipts");
    else if (target.startsWith("cashier:")) {
      const [cashier, name] = target.slice("cashier:".length).split("|");
      dispatch(setInvestigation({ kind: "cashier", type: data.type, cashier, cashierName: name, from: { kind: "store", type: data.type } }));
    }
  };
  const week = weekLabelOf(ctx.params.lpStart, ctx.params.lpEnd);
  const fileBase = `investigation_${data.mine.short}_vs_${data.theirs.short}_${fileSafe(data.type)}_${ctx.params.lpEnd}`;
  const exportReceipts = () =>
    downloadCsv(rowsToCsv(RECEIPT_HEAD, [...receiptCsvRows(data.mine.week, facts.aroundA), [DISCLAIMER]]), `${fileBase}.csv`);
  const exportEvidence = () =>
    downloadCsv(
      evidenceCsv(
        [`Store vs store | ${typeLabel(data.type)} | ${week}`, `${data.mine.name} vs ${data.theirs.name}`],
        [
          { title: "Summary", board: summary },
          { title: "Where", board: where },
          { title: "Receipts", board: receipts },
          { title: "Hand-off", board: handoff },
        ],
      ),
      `${fileBase}_evidence.csv`,
    );

  return (
    <div className={`h-full cc-panel shadow-card-sm ${leaving ? "animate-nb-leave" : ""}`}>
      <NotebookHeader
        crumbs={["Store vs store", typeLabel(data.type)]}
        dates={week}
        backTitle="Back to the comparison"
        centre={<NotebookPair mine={data.mine.name} theirs={data.theirs.name} />}
        waiting={waiting ? <span className="hidden lg:inline text-[11.5px] text-custom-white/95">Reading paid outs</span> : undefined}
        exportDisabled={data.mine.week.length === 0}
        exports={[
          { label: "The evidence", what: "Every step's finding, checks and figures", onPick: exportEvidence },
          { label: "The receipts", what: "Every receipt in the investigation", onPick: exportReceipts },
        ]}
        helpPage="loss-prevention"
        onBack={close}
      />
      <NotebookTabs
        tab={tab}
        onTab={setTab}
        steps={[
          { key: "summary", title: "Summary", answer: summary.checks ? summary.checks.slice(1, 2).concat(summary.checks.slice(4, 5)).map((c) => c.a.split(" | ")[0]).join(" | ") : null },
          { key: "where", title: "Where", answer: where.rows.filter((r) => r.mark !== "grey").map((r) => r.detail).join(", ") || "spread" },
          { key: "receipts", title: "Receipts", answer: `${many(facts.nA, "receipt")}, ${many(facts.windows.length, "window")}` },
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

export default StoreNotebook;
