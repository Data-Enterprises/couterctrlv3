// Interfaces
import type { ReceiptRef } from "../../interfaces";
import type { Evidence } from "../interfaces";

// Components
import CashierLinks from "./CashierLinks";
import EvidenceTable from "./EvidenceTable";
import FactList from "./FactList";
import PairBars from "./PairBars";
import PairBoxes from "./PairBoxes";
import ReceiptGrid from "./ReceiptGrid";
import ShareStacks from "./ShareStacks";

interface EvidenceBlockProps {
  block: Evidence;
  onReceipt: (r: ReceiptRef) => void;
  onGo: (go: string) => void;
}

/** One piece of evidence, drawn by its kind. */
const EvidenceBlock = ({ block: b, onReceipt, onGo }: EvidenceBlockProps) => {
  if (b.kind === "bars") return <PairBars title={b.title} keys={b.key} firstHead={b.firstHead} lastHead={b.lastHead} rows={b.rows} note={b.note} />;
  if (b.kind === "pair") return <PairBoxes boxes={b.boxes} />;
  if (b.kind === "table")
    return <EvidenceTable title={b.title} boxed={b.boxed} cols={b.cols} head={b.head} right={b.right} rows={b.rows} note={b.note} actions={b.actions} onReceipt={onReceipt} onGo={onGo} />;
  if (b.kind === "share") return <ShareStacks title={b.title} stores={b.stores} />;
  if (b.kind === "links") return <CashierLinks title={b.title} links={b.links} note={b.note} onOpen={(cashier, name) => onGo(`cashier:${cashier}|${name}`)} />;
  if (b.kind === "facts") return <FactList intro={b.intro} rows={b.rows} />;
  return <ReceiptGrid rows={b.rows} showCashier={b.showCashier} note={b.note} onReceipt={onReceipt} />;
};

export default EvidenceBlock;
