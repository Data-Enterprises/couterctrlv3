// Hooks
import { useSuggestedExport } from "./hooks";

// Utils
import { DIMS, METRICS } from "../utils";

// Interfaces
import type { SuggestedExportProps } from "./interfaces";

// Components
import CustomBuilder from "../../../../components-dev/export/CustomBuilder";
import ExportGroup from "../../../../components-dev/export/ExportGroup";
import ExportWindow from "../../../../components-dev/export/ExportWindow";
import PresetOption from "../../../../components-dev/export/PresetOption";

/**
 * The Suggested Weight export. One preset per view of the panel, so the file
 * menu asks the same questions the page does, and the rollup behind the tree,
 * the only one that spans stores. Custom groups the store's item rows.
 */
const SuggestedExportModal = (props: SuggestedExportProps) => {
  const { onClose, storeLabel, departmentLabel } = props;
  const x = useSuggestedExport(props);

  return (
    <ExportWindow
      subtitle={[storeLabel, departmentLabel, x.windowLabel && `covers ${x.windowLabel}`].filter(Boolean).join(" | ")}
      onClose={onClose}
      mode={x.mode}
      onMode={x.setMode}
      summary={x.summary}
      disabled={!x.canDownload}
      onDownload={x.download}
    >
      {x.mode === "presets" ? (
        x.presetGroups.map(({ title, presets }) => {
          const ids = presets.map((p) => p.id);
          return (
            <ExportGroup
              key={title}
              title={title}
              allOn={ids.every((id) => x.selected.has(id))}
              onAll={presets.length > 1 ? (on) => x.toggleAll(ids, on) : undefined}
            >
              {presets.map(({ id, label, description, note }) => (
                <PresetOption
                  key={id}
                  label={label}
                  description={description}
                  note={note}
                  checked={x.selected.has(id)}
                  onToggle={() => x.togglePreset(id)}
                />
              ))}
            </ExportGroup>
          );
        })
      ) : (
        <CustomBuilder
          dims={DIMS}
          groupBy={x.groupBy}
          onGroupBy={x.toggleGroupBy}
          metrics={METRICS}
          picks={x.metrics}
          onMetric={x.toggleMetric}
          onMetricFn={x.setMetricFn}
          columns={x.columns}
          rows={x.aggRows}
        />
      )}
    </ExportWindow>
  );
};

export default SuggestedExportModal;
