// Utils
import { formatMeasure } from "../../../utils";
import { ITEMS_SHOWN } from "../../utils";

// Interfaces
import type { ItemRow } from "../../interfaces";

// Components
import ItemLine from "../../components/ItemLine";

interface ItemsSlideProps {
  items: ItemRow[];
  onShowAll: () => void;
}

/** The Items slide: the five biggest items on the exception lines, with Show all for the rest. */
const ItemsSlide = ({ items, onShowAll }: ItemsSlideProps) => (
  <div className="p-3 flex flex-col">
    <div className="grid grid-cols-[minmax(0,1fr)_40px_64px_84px] gap-2 text-[10px] cc-caps-strong pb-1 border-b border-line_hair">
      <span>Item</span>
      <span className="text-right">Qty</span>
      <span className="text-right">Total</span>
      <span className="text-right">Usual qty</span>
    </div>
    {items.slice(0, ITEMS_SHOWN).map((i) => (
      <ItemLine key={i.key} item={i} total={formatMeasure(i.total, "amount")} />
    ))}
    <div className="flex items-center gap-2 pt-2">
      <span className="text-[11.5px] text-content/95 flex-1">
        Top {Math.min(ITEMS_SHOWN, items.length)} of {items.length} items, by total
      </span>
      {items.length > ITEMS_SHOWN && (
        <button onClick={onShowAll} className="cc-btn-outline text-[12px] px-2.5 py-1">
          Show all {items.length} items &rsaquo;
        </button>
      )}
    </div>
  </div>
);

export default ItemsSlide;
