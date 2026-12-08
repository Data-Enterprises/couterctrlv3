// Hooks
import { useState } from "react";

// Utils
import { datasetSummary, withAll } from "../../../../../components-dev/export/utils";
import { buildStoreActivityCsv, downloadCsv } from "../utils";

// Interfaces
import type { StoreWithActivity } from "../../../../../interfaces";
import type { ExportDataset } from "../interfaces";

// Components
import ExportGroup from "../../../../../components-dev/export/ExportGroup";
import ExportWindow from "../../../../../components-dev/export/ExportWindow";
import PresetOption from "../../../../../components-dev/export/PresetOption";

interface StoreActivityExportModalProps {
  onClose: () => void;
  companyName: string;
  stores: StoreWithActivity[];
}

/** The Export CSV pop-up for Store Activity: tick the datasets to include for the company, then download. */
const StoreActivityExportModal = ({
  onClose,
  companyName,
  stores,
}: StoreActivityExportModalProps) => {
  const [selected, setSelected] = useState<Set<ExportDataset>>(() => new Set());

  const missingStores = stores.filter((s) => s.inactive_or_missing_days > 0);

  const toggle = (dataset: ExportDataset) =>
    setSelected((p) => withAll(p, [dataset], !p.has(dataset)));

  const handleDownload = () => {
    const sections: string[] = [];
    if (selected.has("all"))
      sections.push(
        buildStoreActivityCsv(stores, `All Stores — ${companyName}`),
      );
    if (selected.has("missing"))
      sections.push(
        buildStoreActivityCsv(missingStores, `Missing Only — ${companyName}`),
      );
    if (!sections.length) return;
    const safeName = companyName.replace(/[^a-z0-9]/gi, "_");
    downloadCsv(sections.join("\n\n"), `${safeName}_store_activity.csv`);
    onClose();
  };

  const labels = [
    selected.has("all") ? "All stores" : "",
    selected.has("missing") ? "Missing only" : "",
  ].filter(Boolean);

  return (
    <ExportWindow
      subtitle={companyName}
      onClose={onClose}
      summary={datasetSummary(labels)}
      disabled={!selected.size}
      onDownload={handleDownload}
    >
      <ExportGroup title="Stores">
        <PresetOption
          label="All stores"
          description={`Every ${companyName} store`}
          note={`${stores.length.toLocaleString()} stores`}
          checked={selected.has("all")}
          onToggle={() => toggle("all")}
        />
        <PresetOption
          label="Missing only"
          description={missingStores.length ? "Stores with 1+ missing days" : "No stores currently missing days"}
          note={missingStores.length ? `${missingStores.length.toLocaleString()} stores` : undefined}
          disabled={!missingStores.length}
          checked={selected.has("missing")}
          onToggle={() => toggle("missing")}
        />
      </ExportGroup>
    </ExportWindow>
  );
};

export default StoreActivityExportModal;
