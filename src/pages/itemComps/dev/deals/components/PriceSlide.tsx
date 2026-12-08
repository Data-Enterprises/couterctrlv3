// Utils
import { SIDE_FILL } from "../../../../../components-dev/compare/utils";
import { formatCurrency2 } from "../../../../../utils";
import { changeText, NEUTRAL_BAR, TABLE_HEAD } from "../../utils";
import { amount } from "../../utils/format";
import { plural } from "../../utils/lists";
import { PRICE_COLS, PRICE_COLS_NO_COST, priceText } from "../utils";

// Interfaces
import type { DealItem } from "../../interfaces";

// Components
import UnitsBar from "./UnitsBar";

interface PriceSlideProps {
  item: DealItem;
}

/** Each price the item sold at, close ones together, highest first. Vendor funding isn't recorded, so profit is always before it. */
const PriceSlide = ({ item }: PriceSlideProps) => {
  const hasCost = item.costed !== 0;
  const cols = hasCost ? PRICE_COLS : PRICE_COLS_NO_COST;
  const most = Math.max(1, ...item.prices.map((p) => p.units));
  const notes = [
    item.cost !== null && `Recorded cost ${formatCurrency2(item.cost)} a unit`,
    item.returned > 0 &&
      `${plural(Math.round(item.returned * 100) / 100, "returned unit")} left out`,
  ].filter(Boolean);

  return (
    <div className="cc-scroll">
      <div className={`${cols} sticky top-0 z-10 h-7 ${TABLE_HEAD}`}>
        <span>Price</span>
        <span>Units</span>
        <span className="text-right">Sales</span>
        {hasCost && <span className="text-right">Profit each</span>}
      </div>
      {item.prices.map((p) => {
        const under =
          p.off === null ? p.type : `${p.type} | ${Math.round(p.off)}% off`;
        return (
          <div
            key={p.key}
            className={`${cols} h-11 border-b border-line_hair text-[13px] tabular-nums`}
          >
            <span className="min-w-0 leading-tight">
              <span className="block truncate font-semibold">
                {priceText(p)}
              </span>
              <span className="block truncate text-[11px]" title={under}>
                {under}
              </span>
            </span>
            <UnitsBar
              units={p.units}
              most={most}
              fill={p.kind === "deal" ? SIDE_FILL[item.side] : NEUTRAL_BAR}
            />
            <span className="text-right">{amount(p.sales, "sales")}</span>
            {hasCost && (
              <span
                className={`text-right font-semibold ${changeText(p.each !== null && p.each < 0 ? false : null)}`}
                title={
                  p.each === null
                    ? undefined
                    : `${amount(p.costed - p.cogs, "sales")} in all, before vendor funding`
                }
              >
                {p.each === null ? "No cost" : formatCurrency2(p.each)}
              </span>
            )}
          </div>
        );
      })}
      {notes.length > 0 && (
        <p className="px-2 pt-2 text-[12px]">{notes.join(" | ")}</p>
      )}
    </div>
  );
};

export default PriceSlide;
