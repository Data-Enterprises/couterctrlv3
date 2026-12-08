// Hooks
import { useVendorExport } from "./hooks";

// Utils
import { isGraded, ITEM_DIMS, ITEM_METRICS, SOURCES } from "./utils";

// Interfaces
import type { VendorExportProps } from "./interfaces";

// Components
import CustomBuilder from "../../../../components-dev/export/CustomBuilder";
import DayChips from "../../../../components-dev/export/DayChips";
import ExportGroup from "../../../../components-dev/export/ExportGroup";
import ExportWindow from "../../../../components-dev/export/ExportWindow";
import GradeChips from "../../../../components-dev/export/GradeChips";
import PickList from "../../../../components-dev/export/PickList";
import PresetOption from "../../../../components-dev/export/PresetOption";
import VendorPick from "./components/VendorPick";

/**
 * CSV export for Vendors.
 *
 * Scope differs by preset: the vendor list covers every vendor, items cover the
 * open one (all the panel has loaded per selection), and the last pair covers
 * the whole store. The presets are grouped that way.
 */
const VendorExportModal = (props: VendorExportProps) => {
  const { onClose, storeName, vendorName, rows, weekDates } = props;
  const x = useVendorExport(props);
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
      subtitle={`${vendorName} | ${storeName}`}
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
          {x.presetGroups.map(({ title, presets, byVendor }) => (
            <ExportGroup
              key={title}
              title={title}
              scope={byVendor && <VendorPick rows={rows} value={x.vendorPick} onChange={x.setVendorPick} />}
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
                  {isGraded(id) && <GradeChips grades={x.grades[id]} onToggle={(g) => x.toggleGrade(id, g)} />}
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
        >
          <PickList title={`${vendorName} items`} radio options={SOURCES} on={(s) => x.source === s} onPick={x.switchSource} />
          {days}
        </CustomBuilder>
      )}
    </ExportWindow>
  );
};

export default VendorExportModal;
