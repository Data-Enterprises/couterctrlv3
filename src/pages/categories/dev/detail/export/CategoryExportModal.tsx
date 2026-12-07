// Hooks
import { useCategoryExport } from "./hooks";

// Utils
import { ITEM_DIMS, ITEM_METRICS, SOURCES } from "./utils";

// Interfaces
import type { CategoryExportProps } from "./interfaces";

// Components
import CustomBuilder from "../../../../../components-dev/export/CustomBuilder";
import DayChips from "../../../../../components-dev/export/DayChips";
import ExportGroup from "../../../../../components-dev/export/ExportGroup";
import ExportWindow from "../../../../../components-dev/export/ExportWindow";
import GradeChips from "../../../../../components-dev/export/GradeChips";
import PickList from "../../../../../components-dev/export/PickList";
import PresetOption from "../../../../../components-dev/export/PresetOption";

/**
 * CSV export for Categories.
 *
 * The category list covers every category, while items and hours only ever
 * cover the open one, because that is all the endpoints return per selection.
 * The presets are grouped that way, so the window says so.
 */
const CategoryExportModal = (props: CategoryExportProps) => {
  const { onClose, storeName, categoryName, weekDates } = props;
  const x = useCategoryExport(props);
  // One pick of days, whichever side is open.
  const days = (
    <DayChips
      weekDates={weekDates}
      days={x.exportDays}
      onAll={() => x.setExportDays(new Set())}
      onToggle={x.toggleDay}
      hint={x.mode === "presets" ? x.scopeNote : undefined}
    />
  );

  return (
    <ExportWindow
      subtitle={`${categoryName} | ${storeName}`}
      onClose={onClose}
      mode={x.mode}
      onMode={x.setMode}
      summary={x.summary}
      disabled={!x.canDownload}
      onDownload={x.download}
    >
      {x.mode === "presets" ? (
        <>
          {days}
          {x.presetGroups.map(({ title, presets }) => (
            <ExportGroup
              key={title}
              title={title}
              allOn={x.allOn(presets)}
              onAll={presets.length > 1 ? (on) => x.pickAll(presets, on) : undefined}
            >
              {presets.map(({ id, label, description, note, disabled }) => (
                <PresetOption
                  key={id}
                  label={label}
                  description={description}
                  note={note}
                  disabled={disabled}
                  checked={x.selected.has(id)}
                  onToggle={() => x.togglePreset(id)}
                >
                  {id === "items_graded" && <GradeChips grades={x.itemSevs} onToggle={x.toggleItemSev} />}
                </PresetOption>
              ))}
            </ExportGroup>
          ))}
        </>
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
          empty={x.hasItems ? undefined : "Select a category first. Custom exports are built from its items."}
        >
          <PickList title={`${categoryName} items`} radio options={SOURCES} on={(s) => x.source === s} onPick={x.switchSource} />
          {days}
        </CustomBuilder>
      )}
    </ExportWindow>
  );
};

export default CategoryExportModal;
