// Hooks
import { useState } from "react";
import { useMarkdownsCtx, useVisibleMarkdowns } from "../hooks";

// Utils
import { customSummary, withAll } from "../../../../components-dev/export/utils";
import { downloadCsv } from "../../../../utils/csvExport";
import { MARKDOWN_COLUMNS } from "../utils";
import { buildMarkdownsCsv, markdownsFileName } from "./utils";

// Interfaces
import type { MarkdownSortKey } from "../../../../interfaces/markdowns";

// Components
import ExportGroup from "../../../../components-dev/export/ExportGroup";
import ExportWindow from "../../../../components-dev/export/ExportWindow";
import PickList from "../../../../components-dev/export/PickList";
import PresetOption from "../../../../components-dev/export/PresetOption";

interface MarkdownsExportModalProps {
  onClose: () => void;
}

/** The export pop-up: the markdown lines exactly as filtered and sorted on
 *  screen, with the columns picked. Nothing is totalled. */
const MarkdownsExportModal = ({ onClose }: MarkdownsExportModalProps) => {
  const ctx = useMarkdownsCtx();
  const rows = useVisibleMarkdowns();
  const [chosen, setChosen] = useState<Set<MarkdownSortKey>>(
    () => new Set(MARKDOWN_COLUMNS.map((c) => c.key)),
  );

  const toggle = (key: MarkdownSortKey) =>
    setChosen((prev) => withAll(prev, [key], !prev.has(key)));

  const download = () => {
    const columns = MARKDOWN_COLUMNS.filter((c) => chosen.has(c.key));
    downloadCsv(
      buildMarkdownsCsv(rows, columns),
      markdownsFileName(
        ctx.shown.scope,
        ctx.shown.startDate,
        ctx.shown.endDate,
      ),
    );
    onClose();
  };

  return (
    <ExportWindow
      subtitle={`${ctx.shown.scope} | ${ctx.shown.startDate} – ${ctx.shown.endDate}`}
      onClose={onClose}
      summary={customSummary(chosen.size, rows.length)}
      disabled={rows.length === 0 || chosen.size === 0}
      onDownload={download}
    >
      <ExportGroup title="Data">
        {/* The one dataset there is, so it is always picked. */}
        <PresetOption
          radio
          checked
          onToggle={() => {}}
          label="Markdown lines"
          description="As filtered and sorted on screen"
          note={`${rows.length.toLocaleString()} ${rows.length === 1 ? "row" : "rows"}`}
        />
      </ExportGroup>
      <PickList
        title="Columns"
        wide
        options={MARKDOWN_COLUMNS}
        on={(k) => chosen.has(k)}
        onPick={toggle}
        onAll={(on) => setChosen(new Set(on ? MARKDOWN_COLUMNS.map((c) => c.key) : []))}
      />
    </ExportWindow>
  );
};

export default MarkdownsExportModal;
