// Hooks
import { useMarginPerfExport } from "./hooks";

// Utils
import { isGraded, ITEM_DIMS, ITEM_METRICS, SOURCES } from "./utils";

// Interfaces
import type { MarginPerfExportModalProps } from "./interfaces";

// Components
import CustomBuilder from "../../../../components-dev/export/CustomBuilder";
import ExportGroup from "../../../../components-dev/export/ExportGroup";
import ExportWindow from "../../../../components-dev/export/ExportWindow";
import GradeChips from "../../../../components-dev/export/GradeChips";
import PickList from "../../../../components-dev/export/PickList";
import PresetOption from "../../../../components-dev/export/PresetOption";
import DeptPick from "./components/DeptPick";

/** The Sub Dept Margins export: presets for the open department and for the whole store, or a custom export
 *  grouped by date, product or description with a preview. */
const MarginPerfExportModal = (props: MarginPerfExportModalProps) => {
  const { onClose, storeName, subDeptName, subDepts } = props;
  const x = useMarginPerfExport(props);

  return (
    <ExportWindow
      subtitle={`${subDeptName} | ${storeName}`}
      onClose={onClose}
      mode={x.mode}
      onMode={x.setMode}
      summary={x.summary}
      disabled={!x.canDownload}
      onDownload={x.download}
    >
      {x.mode === "presets" ? (
        x.presetGroups.map(({ title, presets, byDept }) => (
          <ExportGroup
            key={title}
            title={title}
            scope={byDept && <DeptPick subDepts={subDepts} value={x.deptPick} onChange={x.setDeptPick} ready={x.gradesReady} />}
          >
            {presets.map(({ id, label, description, note }) => (
              <PresetOption
                key={id}
                label={label}
                description={description}
                note={note}
                checked={x.selected.has(id)}
                onToggle={() => x.togglePreset(id)}
              >
                {isGraded(id) && <GradeChips grades={x.gradePicks[id]} onToggle={(g) => x.toggleGrade(id, g)} />}
              </PresetOption>
            ))}
          </ExportGroup>
        ))
      ) : (
        <CustomBuilder
          dims={ITEM_DIMS}
          groupBy={x.groupBy}
          onGroupBy={x.toggleGroupBy}
          metrics={ITEM_METRICS}
          picks={x.metrics}
          onMetric={x.toggleMetric}
          onMetricFn={x.setMetricFn}
          columns={x.columns}
          rows={x.aggRows}
        >
          <PickList title="Data source" radio options={SOURCES} on={(s) => x.source === s} onPick={x.switchSource} />
        </CustomBuilder>
      )}
    </ExportWindow>
  );
};

export default MarginPerfExportModal;
