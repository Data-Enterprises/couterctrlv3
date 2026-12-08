// Interfaces
import type { ReactNode } from "react";

// Components
import CustomPreview from "./components/CustomPreview";

interface CustomPanesProps {
  columns: { key: string; label: string }[];
  rows: Record<string, ReactNode>[];
  /** Why there is nothing to preview, if not that nothing is picked. */
  empty?: ReactNode;
  /** The pick lists down the left. */
  children: ReactNode;
}

/** An export window's Custom side: what to pick down the left, the file's first rows on the right. Each scrolls on its own. */
const CustomPanes = ({ columns, rows, empty, children }: CustomPanesProps) => (
  <div className="flex-1 min-h-0 grid grid-cols-[288px_minmax(0,1fr)]">
    <div className="overflow-y-auto thin-scrollbar pl-5 pr-2.5 pt-2.5 pb-4 space-y-4">{children}</div>
    <CustomPreview columns={columns} rows={rows} empty={empty} />
  </div>
);

export default CustomPanes;
