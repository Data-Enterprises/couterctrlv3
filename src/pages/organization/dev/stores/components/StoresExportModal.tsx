// Hooks
import { useState } from "react";

// Utils
import { datasetSummary, withAll } from "../../../../../components-dev/export/utils";
import { downloadCsv } from "../../../../../utils/csvExport";
import { buildStoresCsv } from "../utils";

// Interfaces
import type { ExportDataset } from "../interfaces";
import type { Store } from "../../../../../interfaces";

// Components
import ExportGroup from "../../../../../components-dev/export/ExportGroup";
import ExportWindow from "../../../../../components-dev/export/ExportWindow";
import PresetOption from "../../../../../components-dev/export/PresetOption";

interface StoresExportModalProps {
  onClose: () => void;
  allStores: Store[];
  filteredStores: Store[];
}

/** The Export CSV pop-up for the store directory: tick the datasets to include (all stores or the filtered
 *  list), then download. */
const StoresExportModal = ({
  onClose,
  allStores,
  filteredStores,
}: StoresExportModalProps) => {
  const [selected, setSelected] = useState<Set<ExportDataset>>(() => new Set());
  const isFiltered = filteredStores.length !== allStores.length;

  const toggle = (dataset: ExportDataset) =>
    setSelected((p) => withAll(p, [dataset], !p.has(dataset)));

  const handleDownload = () => {
    const sections: string[] = [];
    if (selected.has("all"))
      sections.push(buildStoresCsv(allStores, "All Stores"));
    if (selected.has("filtered"))
      sections.push(buildStoresCsv(filteredStores, "Filtered Results"));
    if (!sections.length) return;
    downloadCsv(sections.join("\n\n"), "stores_directory.csv");
    onClose();
  };

  const labels = [
    selected.has("all") ? "All stores" : "",
    selected.has("filtered") ? "Current filter results" : "",
  ].filter(Boolean);

  return (
    <ExportWindow
      subtitle="Store directory"
      onClose={onClose}
      summary={datasetSummary(labels)}
      disabled={!selected.size}
      onDownload={handleDownload}
    >
      <ExportGroup title="Stores">
        <PresetOption
          label="All stores"
          description="The whole directory"
          note={`${allStores.length.toLocaleString()} stores`}
          checked={selected.has("all")}
          onToggle={() => toggle("all")}
        />
        <PresetOption
          label="Current filter results"
          description={isFiltered ? "Stores matching the current search" : "No search currently applied"}
          note={isFiltered ? `${filteredStores.length.toLocaleString()} stores` : undefined}
          disabled={!isFiltered}
          checked={selected.has("filtered")}
          onToggle={() => toggle("filtered")}
        />
      </ExportGroup>
    </ExportWindow>
  );
};

export default StoresExportModal;
