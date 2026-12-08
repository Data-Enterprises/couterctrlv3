// Hooks
import { useSalesExport } from "./hooks/exportState";

// Utils
import { SOURCES } from "./utils/index";

// Interfaces
import type { SalesExportProps } from "./interfaces/index";

// Components
import CustomBuilder from "../../../../../components-dev/export/CustomBuilder";
import ExportGroup from "../../../../../components-dev/export/ExportGroup";
import ExportWindow from "../../../../../components-dev/export/ExportWindow";
import GradeChips from "../../../../../components-dev/export/GradeChips";
import PickList from "../../../../../components-dev/export/PickList";
import PresetOption from "../../../../../components-dev/export/PresetOption";
import DatesPick from "./components/DatesPick";
import FinancialsStorePicker from "./components/FinancialsStorePicker";

/** The store popup's export: presets for the week on screen, Items Sold and Financials for any dates, or a custom
 *  export from the sub department or hourly rows with a live preview. */
const SalesExportModal = (props: SalesExportProps) => {
  const { onClose, storeName, storeId, startDate, endDate, stores } = props;
  const x = useSalesExport(props);

  return (
    <ExportWindow
      subtitle={storeName}
      onClose={onClose}
      mode={x.mode}
      onMode={x.setMode}
      summary={x.summary}
      disabled={!x.canDownload}
      onDownload={() => void x.download()}
      label={x.fetching ? "Reading the data…" : undefined}
    >
      {x.mode === "presets" ? (
        x.presetGroups.map(({ title, presets }) => (
          <ExportGroup key={title} title={title}>
            {presets.map(({ id, label, description, note }) => (
              <PresetOption
                key={id}
                label={label}
                description={description}
                note={note}
                checked={x.selected.has(id)}
                onToggle={() => x.togglePreset(id)}
              >
                {id === "items" && <GradeChips grades={x.itemSevs} onToggle={x.toggleItemSev} />}
                {id === "dailyrecap" && (
                  <DatesPick
                    dataset={label}
                    from={x.itemsFrom}
                    to={x.itemsTo}
                    onFrom={x.setItemsFrom}
                    onTo={x.setItemsTo}
                    onThisWeek={() => {
                      x.setItemsFrom(startDate);
                      x.setItemsTo(endDate);
                    }}
                  />
                )}
                {id === "financials" && (
                  <>
                    <DatesPick
                      dataset={label}
                      from={x.finFrom}
                      to={x.finTo}
                      onFrom={x.setFinFrom}
                      onTo={x.setFinTo}
                      onThisWeek={() => {
                        x.setFinFrom(startDate);
                        x.setFinTo(endDate);
                      }}
                    />
                    <p className="text-[12px] leading-snug text-brand_slate">{x.financialsNote}</p>
                    {x.canFilterStores && (
                      <FinancialsStorePicker
                        stores={stores!}
                        storeId={storeId}
                        ticked={x.finStores}
                        setTicked={x.setFinStores}
                      />
                    )}
                  </>
                )}
              </PresetOption>
            ))}
          </ExportGroup>
        ))
      ) : (
        <CustomBuilder
          dims={x.dims}
          groupBy={x.groupBy}
          onGroupBy={x.toggleGroupBy}
          metrics={x.mDefs}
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

export default SalesExportModal;
