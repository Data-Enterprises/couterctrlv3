// Utils
import { formatCurrency2 } from "../../../../../utils";
import { amount } from "../../utils/format";
import { PRICE_COLS, PRICE_COLS_NO_COST } from "../utils";

// Interfaces
import type { DealItem } from "../interfaces";

interface PriceTableProps {
  item: DealItem;
}

/** Each price the item sold at. Vendor funding isn't recorded, so profit is always before it. */
const PriceTable = ({ item }: PriceTableProps) => {
  const hasCost = item.costed !== 0;
  const cols = hasCost ? PRICE_COLS : PRICE_COLS_NO_COST;
  return (
    <>
      <div className={`${cols} min-h-[26px] py-1 mx-4 mt-2.5 rounded-md bg-fill_soft cc-caps text-[10px] flex-shrink-0`}>
        <span>Price</span>
        <span>Type</span>
        <span className="text-right">Units</span>
        <span className="text-right">Sales</span>
        <span className="text-right">Off regular</span>
        {hasCost && <span className="text-right">Profit on recorded cost, before vendor funding</span>}
      </div>
      <div className="cc-scroll px-4 pt-0.5 pb-2">
        {item.prices.map((p) => (
          <div key={p.key} className={`${cols} h-[34px] rounded-md even:bg-row_stripe hover:bg-fill_soft text-[13px] text-content tabular-nums`}>
            <span className="font-semibold">{p.price === null ? "Other" : formatCurrency2(p.price)}</span>
            <span className="truncate">
              {p.kind === "deal" ? (
                <span className="px-2 py-0.5 rounded-full bg-fill_track text-[11px] font-semibold">{p.type}</span>
              ) : (
                <span className="text-[12px] font-medium">{p.type}</span>
              )}
            </span>
            <span className="text-right">{amount(p.units, "qty")}</span>
            <span className="text-right font-semibold">{formatCurrency2(p.sales)}</span>
            <span className="text-right">{p.off !== null ? `${Math.round(p.off)}%` : p.kind === "deal" ? "—" : ""}</span>
            {hasCost && <span className="text-right font-semibold">{p.costed !== 0 ? formatCurrency2(p.costed - p.cogs) : "No cost"}</span>}
          </div>
        ))}
      </div>
    </>
  );
};

export default PriceTable;
