// Utils
import { SIDE_FILL } from "../../../../../components-dev/compare/utils";
import { formatCurrency2 } from "../../../../../utils";
import { changeText, NEUTRAL_BAR } from "../../utils";
import { amount, NO_FUNDING } from "../../utils/format";
import { PRICE_COLS, PRICE_COLS_NO_COST, priceText } from "../utils";

// Interfaces
import type { Side } from "../../../../../components-dev/compare/interfaces";
import type { DealPrice } from "../../interfaces";

// Components
import UnitsBar from "./UnitsBar";

interface PriceRowProps {
  price: DealPrice;
  side: Side;
  /** The most units at any price, which fill the bar. */
  most: number;
  /** Whether the table has a profit column. */
  hasCost: boolean;
}

/** One price: what it was and its type, its units, its sales, and the profit on each. */
const PriceRow = ({ price: p, side, most, hasCost }: PriceRowProps) => {
  const under =
    p.off === null ? p.type : `${p.type} | ${Math.round(p.off)}% off`;
  return (
    <div
      className={`${hasCost ? PRICE_COLS : PRICE_COLS_NO_COST} h-11 border-b border-line_hair text-[13px] tabular-nums`}
    >
      <span className="min-w-0 leading-tight">
        <span className="block truncate font-semibold">{priceText(p)}</span>
        <span className="block truncate text-[11px]" title={under}>
          {under}
        </span>
      </span>
      <UnitsBar
        units={p.units}
        most={most}
        fill={p.kind === "deal" ? SIDE_FILL[side] : NEUTRAL_BAR}
      />
      <span className="text-right">{amount(p.sales, "sales")}</span>
      {hasCost && (
        <span
          className={`text-right font-semibold ${changeText(p.each !== null && p.each < 0 ? false : null)}`}
          title={
            p.each === null
              ? undefined
              : `${amount(p.costed - p.cogs, "sales")} in all | ${NO_FUNDING}`
          }
        >
          {p.each === null ? "No cost" : formatCurrency2(p.each)}
        </span>
      )}
    </div>
  );
};

export default PriceRow;
