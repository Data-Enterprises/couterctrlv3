// Utils
import { CUSTOM_FIGURES } from "../utils/customExport";

// Interfaces
import type { CustomTable } from "../interfaces";

// Components
import CustomPreview from "../../../../components-dev/modals/CustomPreview";
import ExportFooter from "../../../../components-dev/modals/ExportFooter";
import GroupByPicker from "../../../../components-dev/modals/GroupByPicker";

interface CustomExportProps {
  /** What this export can group by. */
  choices: { key: string; label: string }[];
  dims: Set<string>;
  onDim: (key: string) => void;
  figures: Set<string>;
  onFigure: (key: string) => void;
  table: CustomTable;
  onCancel: () => void;
  onDownload: () => void;
}

/** An export's Custom side: what to group by and which figures on the left, the file's first rows on the right. */
const CustomExport = ({ choices, dims, onDim, figures, onFigure, table, onCancel, onDownload }: CustomExportProps) => (
  <>
    <div className="grid grid-cols-[200px_minmax(0,1fr)] divide-x divide-line_hair min-h-[360px] max-h-[calc(100vh-220px)]">
      <div className="overflow-y-auto no-scrollbar p-4 space-y-5">
        <GroupByPicker dims={choices} groupBy={dims} onToggle={onDim} />
        <GroupByPicker title="Figures" dims={CUSTOM_FIGURES} groupBy={figures} onToggle={onFigure} />
      </div>
      <CustomPreview rows={table.rows} columns={table.columns} />
    </div>
    <ExportFooter disabled={!table.rows.length} onCancel={onCancel} onDownload={onDownload} />
  </>
);

export default CustomExport;
