// Hooks
import { usePriorItems, useWeekLoad } from "../../hooks/report";

// Utils
import { formatCurrency2 } from "../../../../../utils";
import { TABLE_HEAD } from "../../utils";
import { plural } from "../../utils/lists";
import { WEEKS } from "../../utils/weeks";
import { PRICE_COLS, PRICE_COLS_NO_COST } from "../utils";

// Interfaces
import type { DealItem } from "../../interfaces";

// Components
import Bar from "../../../../../components-dev/skeleton/Bar";
import PriceRow from "./PriceRow";

interface PriceSlideProps {
  item: DealItem;
}

/** Each price the item sold at, close ones together, highest first, then the prior weeks' prices the same way. Vendor funding isn't recorded, so profit is always before it. */
const PriceSlide = ({ item }: PriceSlideProps) => {
  const { prior } = useWeekLoad().state;
  const held = usePriorItems()[item.code];
  const before = prior === "in" ? (held?.prices ?? []) : [];
  const hasCost = item.costed !== 0;
  const cols = hasCost ? PRICE_COLS : PRICE_COLS_NO_COST;
  const row = {
    side: item.side,
    most: Math.max(1, ...[...item.prices, ...before].map((p) => p.units)),
    hasCost,
  };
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
      <p className="px-2 pt-2.5 pb-1 cc-caps text-[11px]">Last {WEEKS} weeks</p>
      {item.prices.map((p) => (
        <PriceRow key={p.key} price={p} {...row} />
      ))}
      {notes.length > 0 && (
        <p className="px-2 pt-2 text-[12px]">{notes.join(" | ")}</p>
      )}
      <p className="px-2 pt-3.5 pb-1 cc-caps text-[11px]">
        Prior {WEEKS} weeks
      </p>
      {before.map((p) => (
        <PriceRow key={p.key} price={p} {...row} />
      ))}
      {prior === "loading"
        ? ["62%", "70%"].map((w) => (
            <div key={w} className={`${cols} h-11 border-b border-line_hair`}>
              <Bar w="80%" />
              <Bar w={w} />
              <Bar />
              {hasCost && <Bar />}
            </div>
          ))
        : !before.length && (
            <p className="px-2 py-2 text-[12px]">
              {prior === "failed" ? "These didn't load." : "It didn't sell."}
            </p>
          )}
    </div>
  );
};

export default PriceSlide;
