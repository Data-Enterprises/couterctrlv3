// Utils
import { ITEMS_HEAD } from "../utils";

// Interfaces
import type { MouseEvent } from "react";
import type { GradedItem, ItemSortColumn, ItemSortState } from "../interfaces";

// Components
import { ChevronDownIcon, ChevronUpIcon } from "@heroicons/react/20/solid";
import ItemRow from "./ItemRow";

interface ItemsTableProps {
  items: GradedItem[];
  sort: ItemSortState;
  onSort: (column: ItemSortColumn) => void;
  /** Right-click on an item: opens the UPC menu for it. */
  onItemMenu: (e: MouseEvent, upc: string) => void;
  /** The item open under its row, by product code. */
  openItem: string | null;
  onToggleItem: (code: string) => void;
}

/** The open sub department's items: TY, LW and LY, sortable. One
 *  opens at a time, under its row. */
const ItemsTable = ({
  items,
  sort,
  onSort,
  onItemMenu,
  openItem,
  onToggleItem,
}: ItemsTableProps) => {
  const chevron = (column: ItemSortColumn) =>
    sort?.column === column &&
    (sort.direction === "desc" ? (
      <ChevronDownIcon className="w-2.5 h-2.5" />
    ) : (
      <ChevronUpIcon className="w-2.5 h-2.5" />
    ));

  return (
    <div className="flex flex-col flex-1 overflow-hidden">
      <div className="flex items-center gap-2.5 px-3 py-1 border-b border-line_hair bg-fill_soft flex-shrink-0">
        <span className="w-[18px] flex-shrink-0" />
        <span className="text-[9px] font-semibold uppercase tracking-wide text-content flex-1">
          Items
        </span>
        <div className="flex items-center gap-[14px]">
          <button
            onClick={() => onSort("ty")}
            className={`${ITEMS_HEAD} pl-2.5`}
            style={{ width: 64 }}
          >
            TY
            {chevron("ty")}
          </button>
          <button
            onClick={() => onSort("lw")}
            className={ITEMS_HEAD}
            style={{ width: 64 }}
          >
            LW
            {chevron("lw")}
          </button>
          <button
            onClick={() => onSort("ly")}
            className={ITEMS_HEAD}
            style={{ width: 64 }}
          >
            LY
            {chevron("ly")}
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto thin-scrollbar">
        {items.map((item) => (
          <ItemRow
            key={item.productCode}
            item={item}
            open={openItem === item.productCode}
            onToggle={() => onToggleItem(item.productCode)}
            onMenu={(e) => onItemMenu(e, item.upc)}
          />
        ))}
      </div>
    </div>
  );
};

export default ItemsTable;
