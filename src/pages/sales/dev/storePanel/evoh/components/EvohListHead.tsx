// Utils
import type { SortState } from "../../../../../../utils/useTriStateSort";
import { COLS, COLS_NARROW } from "../utils/format";

// Interfaces
import type { EvohCol, EvohGridState } from "../interfaces";

// Components
import SortHeader from "../../../../../../components-dev/SortHeader";
import DeptColHead from "./DeptColHead";
import TextColHead from "./TextColHead";

interface EvohListHeadProps {
  grid: EvohGridState;
  sort: SortState<EvohCol>;
  narrow: boolean;
}

/** The grid's headings: UPC, description and sub dept filter the list, the
 *  figures sort it. It scrolls with the rows and sticks to their top, so the
 *  columns always line up. */
const EvohListHead = ({ grid, sort, narrow }: EvohListHeadProps) => {
  const { view, setFilter } = grid;
  const head = (col: EvohCol, label: string) => (
    <SortHeader
      col={col}
      label={label}
      sort={sort}
      onSort={grid.onSort}
      className="min-w-0 justify-end text-[11px] cc-caps-strong"
    />
  );
  return (
    <div
      data-help="evoh-filters"
      className={`cc-thead grid items-center px-[18px] py-1.5 ${
        narrow ? "gap-2" : "gap-3"
      }`}
      style={{ gridTemplateColumns: narrow ? COLS_NARROW : COLS }}
    >
      <TextColHead
        label="UPC"
        placeholder="Search UPC…"
        value={view.upc}
        onApply={(upc) => setFilter({ upc })}
      />
      <TextColHead
        label="Description"
        placeholder="Search description…"
        value={view.name}
        onApply={(name) => setFilter({ name })}
      />
      <DeptColHead
        options={grid.deptOptions}
        values={view.depts}
        onApply={(depts) => setFilter({ depts })}
      />
      {head("received", "Received")}
      {head("sold", "Sold")}
      {head("count", "Count")}
      {head("sellThru", "Sell-thru")}
      <span className="text-right text-[11px] cc-caps-strong">Cost</span>
      {head("value", "EVOH")}
    </div>
  );
};

export default EvohListHead;
