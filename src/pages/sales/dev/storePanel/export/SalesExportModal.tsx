// Hooks
import { useLayoutEffect, useRef } from "react";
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
import ConsolidatePick from "./components/ConsolidatePick";
import DatesPick from "./components/DatesPick";
import FinancialsStorePicker from "./components/FinancialsStorePicker";

/**
 * The store panel's export: every tab's lists, a file each or all in one, or a
 * custom export from the sub department or hourly rows with a live preview. It
 * covers the picked day or the week, and opens at the tab it was opened from.
 */
const SalesExportModal = (props: SalesExportProps) => {
  const { onClose, storeName, storeId, startDate, endDate, stores } = props;
  const x = useSalesExport(props);
  const { custom, financials: fin } = x;
  const openGroup = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const group = openGroup.current;
    const list = group?.closest(".cc-scroll");
    if (!group || !list) return;
    list.scrollTop +=
      group.getBoundingClientRect().top - list.getBoundingClientRect().top - 10;
  }, [x.mode]);

  return (
    <ExportWindow
      subtitle={`${storeName} | ${x.dates}`}
      onClose={onClose}
      mode={x.mode}
      onMode={x.setMode}
      summary={
        x.canConsolidate ? (
          <ConsolidatePick
            summary={x.summary}
            on={x.consolidate}
            onChange={x.setConsolidate}
          />
        ) : (
          x.summary
        )
      }
      disabled={!x.canDownload}
      onDownload={() => void x.download()}
      label={x.fetching ? "Reading the data…" : undefined}
    >
      {x.mode === "presets" ? (
        x.groups.map(({ title, presets }) => {
          const ids = presets.map((p) => p.id);
          return (
            <div key={title} ref={title === x.openAt ? openGroup : undefined}>
              <ExportGroup
                title={title}
                allOn={ids.every((id) => x.selected.has(id))}
                onAll={ids.length > 1 ? (on) => x.pickPresets(ids, on) : undefined}
              >
                {presets.map(({ id, label, description, note }) => (
                  <PresetOption
                    key={id}
                    label={label}
                    description={description}
                    note={note}
                    checked={x.selected.has(id)}
                    onToggle={() => x.pickPresets([id], !x.selected.has(id))}
                  >
                    {id === "items" && (
                      <GradeChips grades={x.itemSevs} onToggle={x.toggleItemSev} />
                    )}
                    {id === "itemssold" && (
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
                          from={fin.finFrom}
                          to={fin.finTo}
                          onFrom={fin.setFinFrom}
                          onTo={fin.setFinTo}
                          onThisWeek={() => {
                            fin.setFinFrom(startDate);
                            fin.setFinTo(endDate);
                          }}
                        />
                        <p className="text-[12px] leading-snug text-brand_slate">
                          {fin.financialsNote}
                        </p>
                        {fin.canFilterStores && (
                          <FinancialsStorePicker
                            stores={stores!}
                            storeId={storeId}
                            ticked={fin.finStores}
                            setTicked={fin.setFinStores}
                          />
                        )}
                      </>
                    )}
                  </PresetOption>
                ))}
              </ExportGroup>
            </div>
          );
        })
      ) : (
        <CustomBuilder
          dims={custom.dims}
          groupBy={custom.groupBy}
          onGroupBy={custom.toggleGroupBy}
          metrics={custom.mDefs}
          picks={custom.metrics}
          onMetric={custom.toggleMetric}
          onMetricFn={custom.setMetricFn}
          columns={custom.columns}
          rows={custom.aggRows}
        >
          <PickList
            title="Data source"
            radio
            options={SOURCES}
            on={(s) => custom.source === s}
            onPick={custom.switchSource}
          />
        </CustomBuilder>
      )}
    </ExportWindow>
  );
};

export default SalesExportModal;
