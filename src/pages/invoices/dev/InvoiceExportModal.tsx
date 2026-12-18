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
  /** The `awg_invoice_lines` rows, corrections applied. */
  onLines: () => void;
  /** The same rows to the server, for the pipeline. */
  onSend: () => void;
  sending: boolean;
  fileName: string;
  /** The file has a store: the lines go out under it, downloaded or sent. */
  storeChosen: boolean;
  handEditCount: number;
  suggestedApplied: boolean;
}

/**
 * The invoice file's export or send: raw, as invoice lines, or to the server, one at
 * a time. Every choice shows what it carries whether or not it is picked,
 * because comparing them is what a reader opens this to do.
 */
const InvoiceExportModal = ({
  onClose,
  onRaw,
  onLines,
  onSend,
  sending,
  fileName,
  storeChosen,
  handEditCount,
  suggestedApplied,
}: InvoiceExportModalProps) => {
  const [choice, setChoice] = useState<InvoiceChoice>("lines");

  const carrying = carriedText(handEditCount, suggestedApplied);
  const options = invoiceOptions(carrying);
  const selected = options.find((o) => o.id === choice)!;
  const blocked = !!selected.needsStore && !storeChosen;
  const send = choice === "send";

  const run = () => {
    if (choice === "raw") onRaw();
    else if (choice === "lines") onLines();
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
