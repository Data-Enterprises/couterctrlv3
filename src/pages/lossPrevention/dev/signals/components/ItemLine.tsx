// Interfaces
import type { ItemRow } from "../interfaces";

interface ItemLineProps {
  item: ItemRow;
  total: string;
  /** Show the item's exception type, as the full list does. */
  withType?: boolean;
  /** Tint an item that never came up in the usual weeks, as the full list does. */
  tintNew?: boolean;
}

/** One item: name and UPC, its quantity and dollars, and its usual quantity; tinted, when asked, if it never came up in the usual weeks. */
const ItemLine = ({ item, total, withType = false, tintNew = false }: ItemLineProps) => (
  <div
    className={`grid ${
      withType ? "grid-cols-[minmax(0,1fr)_72px_40px_64px_84px]" : "grid-cols-[minmax(0,1fr)_40px_64px_84px]"
    } gap-2 items-center py-1 border-b border-line_hair text-[12px] ${
      tintNew && item.isNew ? "bg-delta_negative_bg text-delta_negative_text px-1.5 -mx-1.5" : "text-content"
    }`}
  >
    <span className="flex flex-col min-w-0 leading-tight">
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
