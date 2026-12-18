// Hooks
import { memo } from "react";

// Utils
import type { SortState } from "../../../../../../utils/useTriStateSort";
import { COLS, COLS_NARROW } from "../utils/format";

// Interfaces
import type { EvohCol, EvohRow } from "../interfaces";

// Components
import SortHeader from "../../../../../../components-dev/SortHeader";
import EvohListRow from "./EvohListRow";

interface EvohListProps {
  rows: EvohRow[];
  sort: SortState<EvohCol>;
  onSort: (col: EvohCol) => void;
  openItem: string | null;
  onToggle: (code: string) => void;
  onMenu: (menu: { x: number; y: number; upc: string }) => void;
  narrow: boolean;
}

/** One slide's page of items under its column heads. The head keeps the rows'
 *  scrollbar gutter, so the columns line up. */
const EvohList = ({
  rows,
  sort,
  onSort,
  openItem,
  onToggle,
  onMenu,
  narrow,
}: EvohListProps) => {
  const head = (col: EvohCol, label: string) => (
    <SortHeader
      col={col}
      label={label}
      sort={sort}
      onSort={onSort}
      className="min-w-0 justify-end text-[10px] cc-caps-strong"
    />
  );
  return (
    <div className="h-full min-h-0 flex flex-col">
      <div
        className="flex-none grid items-center gap-2 px-2 py-1.5 bg-fill_soft border-b border-line_hair overflow-y-hidden thin-scrollbar [scrollbar-gutter:stable]"
        style={{ gridTemplateColumns: narrow ? COLS_NARROW : COLS }}
      >
        <span className="text-[10px] cc-caps-strong">Item</span>
        {!narrow && <span className="text-[10px] cc-caps-strong">Sub dept</span>}
        {head("received", "Received")}
        {head("sold", "Sold")}
        {head("count", "Count")}
        {head("sellThru", "Sell-thru")}
        <span className="text-right text-[10px] cc-caps-strong">Cost</span>
        {head("value", "EVOH")}
      </div>
      <div className="cc-scroll [scrollbar-gutter:stable]">
        {rows.length === 0 ? (
          <p className="py-10 text-center text-[13px]">No items match these filters</p>
        ) : (
          rows.map((r) => (
            <EvohListRow
              key={r.code}
              row={r}
              open={openItem === r.code}
              onToggle={onToggle}
              onMenu={onMenu}
              narrow={narrow}
            />
          ))
        )}
      </div>
    </div>
  );
};

export default memo(EvohList);
