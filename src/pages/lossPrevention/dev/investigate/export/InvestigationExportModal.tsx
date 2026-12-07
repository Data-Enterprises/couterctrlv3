// Hooks
import { useInvestigationExport } from "./hooks";

// Utils
import { customChoices } from "./utils";

// Interfaces
import type { ExceptionLine } from "../../../../../api/exceptionLines";
import type { Board } from "../interfaces";
import type { InvestigationKind } from "./interfaces";

// Components
import ExportFooter from "../../../../../components-dev/modals/ExportFooter";
import ExportModalHeader from "../../../../../components-dev/modals/ExportModalHeader";
import PresetOption from "../../../../../components-dev/modals/PresetOption";
import ResizableModalShell from "../../../../../components-dev/modals/ResizableModalShell";
import CustomExport from "../../components/CustomExport";

interface InvestigationExportModalProps {
  kind: InvestigationKind;
  type: string;
  /** Who it is about, as the file's headings say it. */
  who: string;
  /** Who it is about, short, for the file's name. */
  fileWho: string;
  /** Each step's board, by the step's key. */
  boards: Record<string, Board>;
  /** Every receipt in the investigation, as CSV rows. */
  receipts: (string | number)[][];
  /** The exception lines behind those receipts, for Custom. */
  lines: ExceptionLine[];
  onClose: () => void;
}

/** An investigation's export, the same window as the open store's: Presets (each step, and the receipts) or Custom (its receipts grouped the user's way, with a preview). */
const InvestigationExportModal = ({ kind, type, who, fileWho, boards, receipts, lines, onClose }: InvestigationExportModalProps) => {
  const ex = useInvestigationExport({ kind, type, who, fileWho, boards, receipts, lines, onClose });

  return (
    <ResizableModalShell onClose={onClose} storageKey="export-modal:lp:v3" defaultWidth={1140} defaultHeight={960}>
      <ExportModalHeader subtitle={ex.subtitle} mode={ex.mode} onMode={ex.setMode} onClose={onClose} />

      {ex.mode === "presets" ? (
        <>
          <div className="px-4 pt-4 pb-2 space-y-3 overflow-y-auto thin-scrollbar">
            <p className="text-[11px] text-content uppercase tracking-wide font-medium">Select data to include</p>
            {ex.presets.map(({ id, label, what }) => (
              <PresetOption key={id} label={label} description={what} checked={ex.selected.has(id)} onToggle={() => ex.toggle(id)} />
            ))}
          </div>
          <ExportFooter spaced disabled={!ex.selected.size} onCancel={onClose} onDownload={ex.downloadPresets} />
        </>
      ) : (
        <CustomExport
          choices={customChoices(kind, type)}
          dims={ex.custom.dims}
          onDim={ex.custom.toggleDim}
          figures={ex.custom.figures}
          onFigure={ex.custom.toggleFigure}
          table={ex.custom.table}
          onCancel={onClose}
          onDownload={ex.downloadCustom}
        />
      )}
    </ResizableModalShell>
  );
};

export default InvestigationExportModal;
