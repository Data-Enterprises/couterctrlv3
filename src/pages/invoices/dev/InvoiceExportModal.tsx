// Hooks
import { useState } from "react";

// Utils
import { carriedText, invoiceOptions } from "./utils";

// Interfaces
import type { InvoiceChoice } from "./interfaces";

// Components
import ExportGroup from "../../../components-dev/export/ExportGroup";
import ExportWindow from "../../../components-dev/export/ExportWindow";
import PresetOption from "../../../components-dev/export/PresetOption";

interface InvoiceExportModalProps {
  onClose: () => void;
  /** The file's own records, as decoded. */
  onRaw: () => void;
  /** The POS order layout, corrections applied. */
  onOrders: () => void;
  /** Upload for decoding and archiving, corrections written in. */
  onSend: () => void;
  sending: boolean;
  fileName: string;
  /** Only the send is per store -- the endpoint takes one. The orders export
   *  does not ask, because a file carries several AWG stores and the
   *  pipeline maps them off `storenumber`. */
  storeChosen: boolean;
  handEditCount: number;
  suggestedApplied: boolean;
}

/**
 * The invoice file's export or send: raw, as orders, or to the server, one at
 * a time. Every choice shows what it carries whether or not it is picked,
 * because comparing them is what a reader opens this to do.
 */
const InvoiceExportModal = ({
  onClose,
  onRaw,
  onOrders,
  onSend,
  sending,
  fileName,
  storeChosen,
  handEditCount,
  suggestedApplied,
}: InvoiceExportModalProps) => {
  const [choice, setChoice] = useState<InvoiceChoice>("orders");

  const carrying = carriedText(handEditCount, suggestedApplied);
  const options = invoiceOptions(carrying);
  const selected = options.find((o) => o.id === choice)!;
  const blocked = !!selected.needsStore && !storeChosen;
  const send = choice === "send";

  const run = () => {
    if (choice === "raw") onRaw();
    else if (choice === "orders") onOrders();
    else onSend();
  };

  return (
    <ExportWindow
      title="Export or send"
      subtitle={`${fileName} | ${carrying ? `carries ${carrying}` : "nothing corrected"}`}
      onClose={onClose}
      summary={blocked ? "Choose a store first" : selected.title}
      disabled={blocked || sending}
      onDownload={run}
      upload={send}
      label={send ? (sending ? "Sending…" : "Send") : undefined}
    >
      <ExportGroup title="Pick one">
        {options.map((o) => (
          <PresetOption
            key={o.id}
            radio
            label={o.title}
            checked={choice === o.id}
            onToggle={() => setChoice(o.id)}
            description={
              <>
                {o.caption}
                {o.points.map((point) => (
                  <span key={point} className="flex gap-1.5 mt-1 text-content">
                    <span aria-hidden>&middot;</span>
                    <span>{point}</span>
                  </span>
                ))}
              </>
            }
          />
        ))}
      </ExportGroup>
    </ExportWindow>
  );
};

export default InvoiceExportModal;
