// Interfaces
import type { ItemRow } from "../../interfaces";

interface ItemLineProps {
  item: ItemRow;
  total: string;
  /** Show the item's exception type, as the full list does. */
  withType?: boolean;
  /** Name an item that never came up in the usual weeks in red, as the full list does. */
  markNew?: boolean;
}

/** One item: name and UPC, its quantity and dollars, and its usual quantity; its name and UPC red, when asked, if it never came up in the usual weeks. */
const ItemLine = ({ item, total, withType = false, markNew = false }: ItemLineProps) => (
  <div
    className={`grid ${
      withType ? "grid-cols-[minmax(0,1fr)_72px_40px_64px_84px]" : "grid-cols-[minmax(0,1fr)_40px_64px_84px]"
    } gap-2 items-center py-1 border-b border-line_hair text-[12px] text-content`}
  >
    <span className={`flex flex-col min-w-0 leading-tight ${markNew && item.isNew ? "text-delta_negative_text" : ""}`}>
      <span className="font-medium truncate">{item.label}</span>
      <span className="text-[11px]">{item.upc || "no UPC"}</span>
    </span>
    {withType && <span className="truncate">{item.type}</span>}
    <span className="text-right">{Math.round(item.qty)}</span>
    <span className="text-right font-bold">{total}</span>
    <span className="text-right">{item.usualQty ? Math.round(item.usualQty * 10) / 10 : 0}</span>
  </div>
);

export default ItemLine;
