// Hooks
import { useItemCompsCtx } from "../../hooks";

// Interfaces
import type { DealItem } from "../interfaces";

// Components
import ListBadge from "../../../../../components-dev/compare/ListBadge";
import DealFigures from "./DealFigures";
import PriceTable from "./PriceTable";

interface DealDetailProps {
  item: DealItem;
}

/** The open item: its regular price and cost, how much of it went on deal, and each price it sold at. */
const DealDetail = ({ item }: DealDetailProps) => {
  const { weeks } = useItemCompsCtx();
  return (
    <div className="flex-1 min-w-0 min-h-0 flex flex-col" data-help="deal-prices">
      <div className="flex items-center gap-2 h-10 px-4 border-b border-brand_navy/15 bg-fill_soft flex-shrink-0">
        <ListBadge side={item.side} />
        <span className="truncate text-[13px] font-bold text-content">{item.name}</span>
        <span className="text-[12px] text-content tabular-nums">{item.code}</span>
        <div className="flex-1" />
        <span className="text-[12px] font-medium text-content whitespace-nowrap">Last {weeks} weeks</span>
      </div>
      <DealFigures item={item} />
      {item.costed === 0 && (
        <p className="mx-4 mt-2.5 cc-notice border border-severity_watch_text/20 text-[12px] font-semibold flex-shrink-0">
          No cost is recorded for this item here, so it shows units and sales only.
        </p>
      )}
      <PriceTable item={item} />
    </div>
  );
};

export default DealDetail;
