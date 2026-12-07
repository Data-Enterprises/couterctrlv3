// Utils
import { formatMeasure } from "../../../utils";
import { ITEMS_SHOWN } from "../../utils";

// Interfaces
import type { ItemRow } from "../../../interfaces";

// Components
import ItemLine from "../../components/ItemLine";

interface ItemsSlideProps {
  items: ItemRow[];
}

/** The Items slide: the five biggest items on the exception lines; Show all for the rest sits beside its tab. */
const ItemsSlide = ({ items }: ItemsSlideProps) => (
  <div className="flex flex-col">
    <div className="grid grid-cols-[minmax(0,1fr)_40px_64px_84px] gap-2 text-[10px] cc-caps-strong pb-1 border-b border-line_hair">
      <span>Item</span>
      <span className="text-right">Qty</span>
      <span className="text-right">Total</span>
      <span className="text-right">Usual qty</span>
    </div>
    {items.slice(0, ITEMS_SHOWN).map((i) => (
      <ItemLine key={i.key} item={i} total={formatMeasure(i.total, "amount")} />
    ))}
    <div className="text-[11.5px] text-content/95 pt-2">
      Top {Math.min(ITEMS_SHOWN, items.length)} of {items.length} items, by total
    </div>
  </div>
);

export default ItemsSlide;
