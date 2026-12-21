// Utils
import type { SortState } from "../../../../../../utils/useTriStateSort";

// Interfaces
import type { EvohCol, EvohGridState, EvohRow } from "../interfaces";

// Components
import EvohListHead from "./EvohListHead";
import EvohListRow from "./EvohListRow";

interface EvohListProps {
  grid: EvohGridState;
  rows: EvohRow[];
  sort: SortState<EvohCol>;
  openItem: string | null;
  onMenu: (menu: { x: number; y: number; upc: string }) => void;
  narrow: boolean;
}

/** One slide's page of items, edge to edge like Summary's item list. The
 *  negative margins take back the carousel's own padding. */
const EvohList = ({ grid, rows, sort, openItem, onMenu, narrow }: EvohListProps) => (
  <div className="flex-1 min-h-0 -mx-4 -my-3.5 flex flex-col">
    <div className="cc-scroll">
      <div className="min-w-[860px]">
        <EvohListHead grid={grid} sort={sort} narrow={narrow} />
        <div>
          {rows.map((r) => (
            <EvohListRow
              key={r.code}
              row={r}
              open={openItem === r.code}
              onToggle={grid.toggleItem}
              onMenu={onMenu}
              narrow={narrow}
            />
          ))}
        </div>
        {rows.length === 0 && (
          <p className="py-10 text-center text-[13px]">No items match these filters</p>
        )}
      </div>
    </div>
  </div>
);

export default EvohList;
