// Hooks
import { useLPExport } from "./hooks";

// Utils
import { CUSTOM_DIMS } from "../utils/customExport";
import { NO_GRADES_HINT, withAll } from "../../../../components-dev/export/utils";
import { GRADE_CHIPS, LP_PRESET_GROUPS } from "./utils";

// Components
import ExportGroup from "../../../../components-dev/export/ExportGroup";
import ExportWindow from "../../../../components-dev/export/ExportWindow";
import OptionChips from "../../../../components-dev/export/OptionChips";
import PresetOption from "../../../../components-dev/export/PresetOption";
import CustomExport from "../components/CustomExport";

interface LPExportModalProps {
  onClose: () => void;
}

/** The open store's export: Presets (each tab's list) or Custom (a grouping of the user's own, with a preview), downloaded as one CSV. */
const LPExportModal = ({ onClose }: LPExportModalProps) => {
  const ex = useLPExport(onClose);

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
        LP_PRESET_GROUPS.map(({ title, presets }) => {
          const ids = presets.map((p) => p.id);
          return (
            <ExportGroup
              key={title}
              title={title}
              allOn={ids.every((id) => ex.selected.has(id))}
              onAll={(on) => ex.pickLists(withAll(ex.selected, ids, on))}
            >
              {presets.map(({ id, label, what, per }) => (
                <PresetOption
                  key={id}
                  label={label}
                  description={what}
                  note={id === "transactions" ? `${ex.txCounts[ex.txScope].toLocaleString()} rows` : per}
                  checked={ex.selected.has(id)}
                  onToggle={() => ex.toggleList(id)}
                >
                  {id === "cashiers" && (
                    <OptionChips
                      label="Grades"
                      chips={GRADE_CHIPS}
                      on={(g) => ex.grades.has(g)}
                      onPick={ex.toggleGrade}
                      hint={ex.grades.size ? undefined : NO_GRADES_HINT}
                    />
                  )}
                  {id === "transactions" && (
                    <OptionChips
                      label="Rows"
                      chips={[
                        { id: "all", label: "All", count: ex.txCounts.all },
                        { id: "filtered", label: "As filtered on the tab", count: ex.txCounts.filtered },
                      ]}
                      on={(s) => ex.txScope === s}
                      onPick={ex.setTxScope}
                    />
                  )}
                </PresetOption>
              ))}
            </ExportGroup>
          );
        })
      ) : (
        <CustomExport
          choices={CUSTOM_DIMS}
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

export default LPExportModal;
