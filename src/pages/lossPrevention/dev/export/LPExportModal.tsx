// Hooks
import { useLPExport } from "./hooks";

// Utils
import { CUSTOM_DIMS, CUSTOM_FIGURES } from "../utils/customExport";
import { GRADE_CHIPS, LP_PRESETS } from "./utils";

// Interfaces
import type { Grade } from "../interfaces";
import type { TxScope } from "./interfaces";

// Components
import CustomPreview from "../../../../components-dev/modals/CustomPreview";
import ExportFooter from "../../../../components-dev/modals/ExportFooter";
import ExportModalHeader from "../../../../components-dev/modals/ExportModalHeader";
import GroupByPicker from "../../../../components-dev/modals/GroupByPicker";
import PresetOption from "../../../../components-dev/modals/PresetOption";
import ResizableModalShell from "../../../../components-dev/modals/ResizableModalShell";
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
        <>
          <div className="grid grid-cols-[200px_1fr] divide-x divide-line_hair min-h-[360px] max-h-[calc(100vh-220px)]">
            <div className="overflow-y-auto no-scrollbar p-4 space-y-5">
              <GroupByPicker dims={CUSTOM_DIMS} groupBy={ex.dims} onToggle={ex.toggleDim} />
              <GroupByPicker title="Figures" dims={CUSTOM_FIGURES} groupBy={ex.figures} onToggle={ex.toggleFigure} />
            </div>
            <CustomPreview rows={ex.custom.rows} columns={ex.custom.columns} />
          </div>
          <ExportFooter disabled={!ex.custom.rows.length} onCancel={onClose} onDownload={ex.downloadCustom} />
        </>
      )}
    </ResizableModalShell>
  );
};

export default LPExportModal;
