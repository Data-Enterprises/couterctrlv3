// Utils
import { formatCurrency2 } from "../../../../../../utils";
import { BASKET_COLS, KIND_LABEL, shortDate } from "../utils";

// Interfaces
import type { SeenBasket } from "../interfaces";

interface BasketRowProps {
  basket: SeenBasket;
  on: boolean;
  onPick: () => void;
}

/** One basket in the window's list: when, how it bought the list, where it rang, how many items, and what it came to. */
const BasketRow = ({ basket, on, onPick }: BasketRowProps) => (
  <button
    type="button"
    aria-pressed={on}
    onClick={onPick}
    className={`w-full ${BASKET_COLS} h-8 px-2 rounded-md border text-left text-[12.5px] tabular-nums ${
      on
        ? "cc-row-selected"
        : "border-transparent even:bg-row_stripe hover:bg-fill_soft"
    }`}
  >
    <span>{shortDate(basket.date)}</span>
    <span className="justify-self-start cc-tag text-[10.5px] bg-fill_muted text-brand_navy">
      {KIND_LABEL[basket.kind]}
    </span>
    <span className="truncate">
      Register {basket.terminal} | Sale {basket.saleId}
    </span>
    <span className="text-right">{basket.items}</span>
    <span className="text-right font-semibold">
      {formatCurrency2(basket.spend)}
    </span>
  </button>
);

export default BasketRow;
