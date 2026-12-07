// Utils
import { plural } from "../../utils/lists";

// Interfaces
import type { DealItem } from "../interfaces";

// Components
import ListBadge from "../../../../../components-dev/compare/ListBadge";

interface DealItemRowProps {
  item: DealItem;
  selected: boolean;
  onPick: () => void;
}

/** An item in Deals' list, with how many prices it sold at and how many were deals. */
const DealItemRow = ({ item, selected, onPick }: DealItemRowProps) => (
  <button
    type="button"
    aria-pressed={selected}
    onClick={onPick}
    className={`w-full flex items-center gap-2.5 pl-2.5 pr-3 py-2 text-left border-l-2 border-b border-b-brand_navy/15 transition-colors ${
      selected ? "cc-row-selected" : "border-transparent hover:bg-fill_soft"
    }`}
  >
    <ListBadge side={item.side} />
    <span className="flex-1 min-w-0">
      <span className="block truncate text-[13px] font-medium text-content">{item.name}</span>
      <span className="block text-[12px] text-content/95">
        {plural(item.prices.length, "price")} | {item.prices.filter((p) => p.kind === "deal").length} deal
      </span>
    </span>
  </button>
);

export default DealItemRow;
