// Hooks
import { useInvestigationExport } from "./hooks";

// Utils
import { customChoices } from "./utils";

// Interfaces
import type { ExceptionLine } from "../../../../../api/exceptionLines";
import type { Board } from "../interfaces";
import type { InvestigationKind } from "./interfaces";

// Components
import ExportGroup from "../../../../../components-dev/export/ExportGroup";
import ExportWindow from "../../../../../components-dev/export/ExportWindow";
import PresetOption from "../../../../../components-dev/export/PresetOption";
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
    <ExportWindow
      subtitle={ex.subtitle}
      onClose={onClose}
      mode={ex.mode}
      onMode={ex.setMode}
      summary={ex.summary}
      disabled={!ex.canDownload}
      onDownload={ex.download}
    >
      {ex.mode === "presets" ? (
        <>
          <ExportGroup title="Steps" allOn={ex.allSteps} onAll={ex.pickSteps}>
            {ex.steps.map(({ id, label, what }) => (
              <PresetOption key={id} label={label} description={what} checked={ex.selected.has(id)} onToggle={() => ex.toggle(id)} />
            ))}
          </ExportGroup>
          <ExportGroup title="Detail">
            <PresetOption
              label={ex.receipts.label}
              description={ex.receipts.what}
              note={`${receipts.length.toLocaleString()} ${receipts.length === 1 ? "row" : "rows"}`}
              checked={ex.selected.has(ex.receipts.id)}
              onToggle={() => ex.toggle(ex.receipts.id)}
            />
          </ExportGroup>
        </>
      ) : (
        <CustomExport
          choices={customChoices(kind, type)}
          dims={ex.custom.dims}
          onDim={ex.custom.toggleDim}
          figures={ex.custom.figures}
          onFigure={ex.custom.toggleFigure}
          table={ex.custom.table}
        />
      )}
    </ExportWindow>
  );
};

export default InvestigationExportModal;
