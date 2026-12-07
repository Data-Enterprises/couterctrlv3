// Hooks
import { useLPExport } from "./hooks";

// Utils
import { CUSTOM_DIMS } from "../utils/customExport";
import { GRADE_CHIPS, LP_PRESETS } from "./utils";

// Interfaces
import type { Grade } from "../interfaces";
import type { TxScope } from "./interfaces";

// Components
import ExportFooter from "../../../../components-dev/modals/ExportFooter";
import ExportModalHeader from "../../../../components-dev/modals/ExportModalHeader";
import PresetOption from "../../../../components-dev/modals/PresetOption";
import ResizableModalShell from "../../../../components-dev/modals/ResizableModalShell";
import CustomExport from "../components/CustomExport";
import ChoiceChips from "./components/ChoiceChips";

interface LPExportModalProps {
  onClose: () => void;
}

/** The open store's export, laid out like Sales': Presets (each tab's list) or Custom (a grouping of the user's own, with a preview), downloaded as one CSV. */
const LPExportModal = ({ onClose }: LPExportModalProps) => {
  const ex = useLPExport(onClose);

  return (
    <ResizableModalShell onClose={onClose} storageKey="export-modal:lp:v3" defaultWidth={1140} defaultHeight={960}>
      <ExportModalHeader subtitle={ex.subtitle} mode={ex.mode} onMode={ex.setMode} onClose={onClose} />

      {ex.mode === "presets" ? (
        <>
          <div className="px-4 pt-4 pb-2 space-y-3 overflow-y-auto thin-scrollbar">
            <p className="text-[11px] text-content uppercase tracking-wide font-medium">Select data to include</p>
            {LP_PRESETS.map(({ id, label, what }) => (
              <PresetOption
                key={id}
                label={label}
                description={what}
                checked={ex.selected.has(id)}
                onToggle={() => ex.toggleList(id)}
              >
                {id === "cashiers" && (
                  <ChoiceChips
                    options={GRADE_CHIPS}
                    on={(g) => ex.grades.has(g as Grade)}
                    onPick={(g) => ex.toggleGrade(g as Grade)}
                  />
                )}
                {id === "transactions" && (
                  <ChoiceChips
                    options={[
                      { id: "all", label: `All ${ex.txCounts.all}` },
                      { id: "filtered", label: `As filtered on the tab ${ex.txCounts.filtered}` },
                    ]}
                    on={(s) => ex.txScope === s}
                    onPick={(s) => ex.pickTxScope(s as TxScope)}
                  />
                )}
              </PresetOption>
            ))}
          </div>
          <ExportFooter spaced disabled={!ex.canDownload} onCancel={onClose} onDownload={ex.downloadPresets} />
        </>
      ) : (
        <CustomExport
          choices={CUSTOM_DIMS}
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

export default LPExportModal;
