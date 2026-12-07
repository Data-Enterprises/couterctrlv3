// Hooks
import { useState } from "react";
import { useCouponExport } from "../../hooks";

// Utils
import { customSummary } from "../../../../../components-dev/export/utils";
import { rowsToCsv, downloadCsv } from "../../../../../utils/csvExport";
import { buildPresetCsv, DIMS, METRICS } from "../../utils";

// Interfaces
import type { ExportMode } from "../../../../../components-dev/export/interfaces";
import type { CouponItem } from "../../../../../interfaces";

// Components
import CustomBuilder from "../../../../../components-dev/export/CustomBuilder";
import ExportGroup from "../../../../../components-dev/export/ExportGroup";
import ExportWindow from "../../../../../components-dev/export/ExportWindow";
import PickList from "../../../../../components-dev/export/PickList";
import PresetOption from "../../../../../components-dev/export/PresetOption";

interface CouponsExportModalProps {
  onClose: () => void;
  title: string;
  subtitle: string;
  rows: CouponItem[];
}

/** The Coupons export. Presets downloads the coupon records as they are; Custom groups by chosen fields with
 *  combined metrics and a live preview. Data from several stores adds a store list to both. */
const CouponsExportModal = ({
  onClose,
  title,
  subtitle,
  rows,
}: CouponsExportModalProps) => {
  const [mode, setMode] = useState<ExportMode>("presets");
  const {
    uniqueStores,
    isMultiStore,
    selectedStores,
    setSelectedStores,
    toggleStore,
    filteredRows,
    groupBy,
    toggleGroupBy,
    metrics,
    toggleMetric,
    setMetricFn,
    aggRows,
    columns,
  } = useCouponExport(rows);

  const noStores = isMultiStore && selectedStores.size === 0;
  const recordCount = `${filteredRows.length.toLocaleString()} ${filteredRows.length === 1 ? "row" : "rows"}`;
  const canDownload =
    mode === "presets"
      ? filteredRows.length > 0
      : columns.length > 0 && aggRows.length > 0;

  const handlePresetDownload = () => {
    const label = `${title} — ${subtitle}`;
    const safeName = title.replace(/[^a-z0-9]/gi, "_");
    downloadCsv(buildPresetCsv(filteredRows, label), `${safeName}.csv`);
    onClose();
  };

  const handleCustomDownload = () => {
    if (!columns.length || !aggRows.length) return;
    const headers = columns.map((c) => c.label);
    const data = aggRows.map((r) => columns.map((c) => r[c.key] ?? ""));
    const safeName = title.replace(/[^a-z0-9]/gi, "_");
    downloadCsv(rowsToCsv(headers, data), `${safeName}_custom.csv`);
    onClose();
  };

  const stores = isMultiStore && (
    <PickList
      title="Stores"
      scroll
      options={uniqueStores.map((s) => ({ key: s.number, label: s.name }))}
      on={(n) => selectedStores.has(n)}
      onPick={toggleStore}
      onAll={(on) =>
        setSelectedStores(new Set(on ? uniqueStores.map((s) => s.number) : []))
      }
    />
  );

  return (
    <ExportWindow
      subtitle={subtitle}
      onClose={onClose}
      mode={mode}
      onMode={setMode}
      summary={
        noStores
          ? "Pick at least one store"
          : mode === "custom"
            ? customSummary(columns.length, aggRows.length)
            : `Coupon Records, ${recordCount}`
      }
      disabled={!canDownload}
      onDownload={mode === "custom" ? handleCustomDownload : handlePresetDownload}
    >
      {mode === "presets" ? (
        <>
          {stores}
          <ExportGroup title="Data">
            {/* The one dataset there is, so it is always picked. */}
            <PresetOption
              radio
              checked
              onToggle={() => {}}
              label="Coupon Records"
              description={title}
              note={recordCount}
            />
          </ExportGroup>
        </>
      ) : (
        <CustomBuilder
          dims={DIMS}
          groupBy={groupBy}
          onGroupBy={toggleGroupBy}
          metrics={METRICS}
          picks={metrics}
          onMetric={toggleMetric}
          onMetricFn={setMetricFn}
          columns={columns}
          rows={aggRows}
          empty={noStores ? "Pick at least one store to see a preview." : undefined}
        >
          {stores}
        </CustomBuilder>
      )}
    </ExportWindow>
  );
};

export default CouponsExportModal;
