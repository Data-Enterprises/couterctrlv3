// Utils
import { SIDE_FILL } from "../../../../../components-dev/compare/utils";
import { formatCurrency2 } from "../../../../../utils";
import { CARD, NEUTRAL_BAR, TABLE_HEAD } from "../../utils";
import { amount } from "../../utils/format";
import { plural } from "../../utils/lists";
import { PRICE_COLS, PRICE_COLS_NO_COST } from "../utils";

// Interfaces
import type { DealItem } from "../interfaces";

interface PriceTableProps {
  item: DealItem;
}

/** Each price the item sold at, its units as a bar. Vendor funding isn't recorded, so profit is always before it. */
const PriceTable = ({ item }: PriceTableProps) => {
  const hasCost = item.costed !== 0;
  const cols = hasCost ? PRICE_COLS : PRICE_COLS_NO_COST;
  const top = Math.max(1, ...item.prices.map((p) => p.units));

  return (
    <div className={`flex-1 min-h-0 flex flex-col overflow-hidden ${CARD}`}>
      <div className="flex items-baseline gap-2 px-3.5 pt-3 pb-2 flex-shrink-0">
        <span className="text-[14px] font-bold">What each price did</span>
        <span className="text-[12px]">units sold at each price, highest price first</span>
      </div>
      <div className={`${cols} py-1.5 mx-3.5 flex-shrink-0 ${TABLE_HEAD}`}>
        <span>Price</span>
        <span>Type</span>
        <span>Units</span>
        <span className="text-right">Sales</span>
        <span className="text-right">Off regular</span>
        {hasCost && <span className="text-right">Profit on recorded cost, before vendor funding</span>}
      </div>
      <div className="cc-scroll px-3.5 pb-2">
        {item.prices.map((p) => (
          <div key={p.key} className={`${cols} h-10 border-b border-line_hair text-[13px] tabular-nums`}>
            <span className="font-bold">{p.price === null ? "Other" : formatCurrency2(p.price)}</span>
            <span className="truncate" title={p.type}>
              {p.type}
            </span>
            <span className="flex items-center gap-2">
              <span className="flex-1 h-3">
                <span
                  className={`block h-full rounded-r ${p.kind === "deal" ? SIDE_FILL[item.side] : NEUTRAL_BAR}`}
                  style={{ width: `${(p.units / top) * 100}%` }}
                />
              </span>
              <span className="min-w-11 text-right font-semibold">{amount(p.units, "qty")}</span>
            </span>
            <span className="text-right">{formatCurrency2(p.sales)}</span>
            <span className="text-right">{p.off !== null ? `${Math.round(p.off)}%` : p.kind === "deal" ? "—" : ""}</span>
            {hasCost && <span className="text-right font-semibold">{p.costed !== 0 ? formatCurrency2(p.costed - p.cogs) : "No cost"}</span>}
          </div>
        ))}
        {item.returned > 0 && <p className="p-2 text-[12px]">{plural(Math.round(item.returned * 100) / 100, "returned unit")} left out of this table</p>}
      </div>
    </div>
  );
};

export default PriceTable;
