// Hooks
import { useState } from "react";

// Utils
import { datasetSummary, withAll } from "../../../../components-dev/export/utils";
import { downloadCsv } from "../../../../utils/csvExport";
import { buildUsersCsv } from "../utils";

// Interfaces
import type { ExportDataset } from "../interfaces";
import type { User, UserLevel } from "../../../../interfaces";

// Components
import ExportGroup from "../../../../components-dev/export/ExportGroup";
import ExportWindow from "../../../../components-dev/export/ExportWindow";
import PresetOption from "../../../../components-dev/export/PresetOption";

interface UsersExportModalProps {
  onClose: () => void;
  allUsers: User[];
  filteredUsers: User[];
  userLevels: UserLevel[];
  scopeLabel: string;
  /** Any of the grid's filters is narrowing the list (see filtersApplied). */
  filtersActive: boolean;
}

/** The Export CSV pop-up for users: tick the datasets to include (all users or the filtered list), then
 *  download. The header says whether it is the active or inactive list. */
const UsersExportModal = ({
  onClose,
  allUsers,
  filteredUsers,
  userLevels,
  scopeLabel,
  filtersActive,
}: UsersExportModalProps) => {
  const [selected, setSelected] = useState<Set<ExportDataset>>(() => new Set());
  const isFiltered = filtersActive;

  const toggle = (dataset: ExportDataset) =>
    setSelected((p) => withAll(p, [dataset], !p.has(dataset)));

  const handleDownload = () => {
    const sections: string[] = [];
    if (selected.has("all"))
      sections.push(
        buildUsersCsv(allUsers, userLevels, `All Users — ${scopeLabel}`),
      );
    if (selected.has("filtered"))
      sections.push(
        buildUsersCsv(
          filteredUsers,
          userLevels,
          `Filtered Results — ${scopeLabel}`,
        ),
      );
    if (!sections.length) return;
    const safeName = scopeLabel.replace(/[^a-z0-9]/gi, "_");
    downloadCsv(sections.join("\n\n"), `${safeName}_users.csv`);
    onClose();
  };

  const labels = [
    selected.has("all") ? "All users" : "",
    selected.has("filtered") ? "Current filter results" : "",
  ].filter(Boolean);

  return (
    <ExportWindow
      subtitle={scopeLabel}
      onClose={onClose}
      summary={datasetSummary(labels)}
      disabled={!selected.size}
      onDownload={handleDownload}
    >
      <ExportGroup title="Users">
        <PresetOption
          label="All users"
          description="Everyone in the list, filtered or not"
          note={`${allUsers.length.toLocaleString()} users`}
          checked={selected.has("all")}
          onToggle={() => toggle("all")}
        />
        <PresetOption
          label="Current filter results"
          description={isFiltered ? "Users matching the current filters" : "No filters currently applied"}
          note={isFiltered ? `${filteredUsers.length.toLocaleString()} users` : undefined}
          disabled={!isFiltered}
          checked={selected.has("filtered")}
          onToggle={() => toggle("filtered")}
        />
      </ExportGroup>
    </ExportWindow>
  );
};

export default UsersExportModal;
