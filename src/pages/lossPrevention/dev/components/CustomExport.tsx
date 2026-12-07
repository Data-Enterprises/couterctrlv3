// Utils
import { CUSTOM_FIGURES } from "../utils/customExport";

// Interfaces
import type { CustomTable } from "../interfaces";

// Components
import CustomPanes from "../../../../components-dev/export/CustomPanes";
import PickList from "../../../../components-dev/export/PickList";

interface CustomExportProps {
  /** What this export can group by. */
  choices: { key: string; label: string }[];
  dims: Set<string>;
  onDim: (key: string) => void;
  figures: Set<string>;
  onFigure: (key: string) => void;
  table: CustomTable;
}

/** An export's Custom side: what to group by and which figures on the left, the file's first rows on the right. */
const CustomExport = ({ choices, dims, onDim, figures, onFigure, table }: CustomExportProps) => (
  <CustomPanes columns={table.columns} rows={table.rows} empty="Pick what to group by, or a figure, to see a preview.">
    <PickList title="Group by" options={choices} on={(k) => dims.has(k)} onPick={onDim} />
    <PickList title="Figures" options={CUSTOM_FIGURES} on={(k) => figures.has(k)} onPick={onFigure} />
  </CustomPanes>
);

export default CustomExport;
