// Hooks
import { useMemo, useState, type ReactNode } from "react";
import { useTriStateSort } from "../../utils/useTriStateSort";

// Utils
import { PERF_SORT_HEADER } from "../utils";
import { COMPARE_PICKER_HEAD } from "./utils";

// Interfaces
import type { ComparePickerColumn } from "./interfaces";

// Components
import SortHeader from "../SortHeader";
import StoreColFilter from "../StoreColFilter";

interface ComparePickerProps<R, C extends string> {
  /** The sentence above the list: the open store's own figure and what picking does. */
  intro: ReactNode;
  /** Every other store, already in the page's default order (worst first). */
  rows: R[];
  keyOf: (row: R) => string;
  /** The texts the store search matches: the name and the number. */
  searchOf: (row: R) => string[];
  /** The sortable columns after the store column. */
  columns: ComparePickerColumn<C>[];
  sortValue: (row: R, col: C) => number | null;
  /** The grid template, header and rows alike, and the width the list scrolls under. */
  gridCols: string;
  minWidth: number;
  cells: (row: R) => ReactNode;
  isPicked: (row: R) => boolean;
  onPick: (row: R) => void;
  rowTitle: (row: R) => string;
}

/**
 * A page's Compare tab list, the part every page with compare mode shares: the sentence, the store search and
 * sortable headers, a row per store that picks it as the counterpart, the picked one marked, and the empty state.
 * The page supplies the figures.
 */
const ComparePicker = <R, C extends string>({
  intro,
  rows,
  keyOf,
  searchOf,
  columns,
  sortValue,
  gridCols,
  minWidth,
  cells,
  isPicked,
  onPick,
  rowTitle,
}: ComparePickerProps<R, C>) => {
  const { sort, handleSort, applySort } = useTriStateSort<C>();
  // Narrows which stores are listed, never what the open store is measured against.
  const [storeFilter, setStoreFilter] = useState("");
  const searched = useMemo(() => {
    const q = storeFilter.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter((r) => searchOf(r).some((t) => t.toLowerCase().includes(q)));
  }, [rows, storeFilter, searchOf]);
  const sorted = applySort(searched, sortValue);

  return (
    <div className="h-full overflow-auto thin-scrollbar">
      <div style={{ minWidth }}>
        <p className="px-2 py-2 text-[12px] text-content/95 border-b border-line_hair">{intro}</p>

        <div className={COMPARE_PICKER_HEAD} style={{ gridTemplateColumns: gridCols }}>
          <span className="min-w-0 flex items-center">
            <StoreColFilter value={storeFilter} onApply={setStoreFilter} />
          </span>
          {columns.map((c) => (
            <SortHeader
              key={c.col}
              col={c.col}
              label={c.label}
              sort={sort}
              onSort={handleSort}
              className={`${PERF_SORT_HEADER} ${c.className ?? ""}`}
            />
          ))}
        </div>

        {sorted.map((r) => (
          <div
            key={keyOf(r)}
            role="button"
            tabIndex={0}
            onClick={() => onPick(r)}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                onPick(r);
              }
            }}
            title={rowTitle(r)}
            className={`grid gap-2.5 items-center px-2 py-[7px] border-b last:border-b-0 hover:bg-fill_soft cursor-pointer text-[13px] text-content ${
              isPicked(r) ? "cc-row-selected" : "border-brand_navy/15 even:bg-row_stripe"
            }`}
            style={{ gridTemplateColumns: gridCols }}
          >
            {cells(r)}
          </div>
        ))}

        {sorted.length === 0 && (
          <div className="px-3 py-6 text-center text-[12.5px] text-content/95">No other stores in this search.</div>
        )}
      </div>
    </div>
  );
};

export default ComparePicker;
