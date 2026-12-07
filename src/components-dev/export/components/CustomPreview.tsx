// Utils
import { PREVIEW_ROWS } from "../utils";

// Interfaces
import type { ReactNode } from "react";

interface CustomPreviewProps {
  columns: { key: string; label: string }[];
  rows: Record<string, ReactNode>[];
  /** Why there is nothing to preview, if not that nothing is picked. */
  empty?: ReactNode;
}

/** A custom export's preview: the file's first rows for what is picked, and how many more there are. */
const CustomPreview = ({ columns, rows, empty = "Pick what to group by, or a metric, to see a preview." }: CustomPreviewProps) => {
  const shown = columns.length > 0 && rows.length > 0;
  return (
    <section aria-label="Preview" className="flex flex-col min-w-0 min-h-0 pl-2.5 pr-5 pt-2.5 pb-4">
      <div className="flex items-center justify-between gap-3 min-h-[20px] mb-1.5">
        <p className="font-mono uppercase tracking-[0.08em] font-bold text-[9.5px] text-brand_slate">Preview</p>
        {shown && (
          <span className="text-[12px] text-brand_slate">
            Showing {Math.min(PREVIEW_ROWS, rows.length)} of {rows.length.toLocaleString()} {rows.length === 1 ? "row" : "rows"}
          </span>
        )}
      </div>
      <div className="flex-1 min-h-0 rounded-lg border border-brand_line bg-brand_paper overflow-auto thin-scrollbar">
        {shown ? (
          <table className="min-w-full text-[12px] border-collapse">
            <thead className="cc-thead">
              <tr>
                {columns.map((c) => (
                  <th key={c.key} className="cc-th text-content">
                    {c.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.slice(0, PREVIEW_ROWS).map((row, i) => (
                <tr key={i}>
                  {columns.map((c) => (
                    <td key={c.key} className="cc-td text-content tabular-nums max-w-[280px] truncate">
                      {row[c.key] ?? "—"}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p className="h-full flex items-center justify-center p-6 text-center text-[13px] leading-relaxed text-brand_slate">{empty}</p>
        )}
      </div>
    </section>
  );
};

export default CustomPreview;
