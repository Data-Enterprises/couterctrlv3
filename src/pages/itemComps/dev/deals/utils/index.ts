// Utils
import { formatCurrency2 } from "../../../../../utils";
import { partOf, SAME_PRICE } from "../../utils/deals";
import { amount, changeOf, wasLine } from "../../utils/format";
import { plural } from "../../utils/lists";
import { changePct } from "../../utils/report";
import { WEEKS } from "../../utils/weeks";

// Interfaces
import type {
  ByPeriod,
  DealItem,
  DealPrice,
  Figure,
  LoadState,
} from "../../interfaces";

/** A price row: the price over its type, units as a bar and a number, sales, and profit on each where there is a cost. */
export const PRICE_COLS =
  "grid grid-cols-[124px_minmax(0,1fr)_72px_82px] gap-3 items-center px-2";
export const PRICE_COLS_NO_COST =
  "grid grid-cols-[124px_minmax(0,1fr)_72px] gap-3 items-center px-2";

/** A store row: its name, units on deal as a bar and a number, its regular price, and its average deal price. */
export const STORE_COLS =
  "grid grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)_64px_78px] gap-3 items-center px-2";

/** A row's price, or the lowest and highest in it once they are more than rounding apart. */
export const priceText = ({ price, low, high }: DealPrice) =>
  price === null
    ? "Other"
    : high - low > SAME_PRICE * 2 + 1e-9
      ? `${formatCurrency2(low)} to ${formatCurrency2(high)}`
      : formatCurrency2(price);

/** Units in a week, with a decimal for an item that sells only a few. */
const aWeek = (units: number) => {
  const week = units / WEEKS;
  return week < 10 ? String(Number(week.toFixed(1))) : amount(week, "qty");
};

/** The open item's four figures. `before` is its units in the weeks before. */
export const dealFigures = (
  { regular, cost, deal, dealOff, units, costed, cogs }: DealItem,
  before: number,
  state: ByPeriod<LoadState>,
): Figure[] => {
  const varies = regular !== null && regular.high > regular.low;
  return [
    {
      key: "units",
      label: "Units a week",
      value: aWeek(units),
      change: changeOf(state, changePct(units, before), "%"),
      sub: wasLine(state, aWeek(before)),
    },
    {
      key: "average",
      label: "Avg deal price",
      value: formatCurrency2(deal.sales / deal.units),
      sub:
        dealOff === null || !regular
          ? "No regular price"
          : `${Math.round(dealOff)}% below ${varies ? "regular" : formatCurrency2(regular.price)}`,
      tip: varies
        ? `Regular price ${formatCurrency2(regular.low)} to ${formatCurrency2(regular.high)} across stores`
        : undefined,
    },
    {
      key: "deal",
      label: "Sold on deal",
      value: partOf(deal.units, units),
      sub: `${amount(deal.units, "qty")} of ${plural(Math.round(units), "unit")}`,
    },
    {
      key: "profit",
      label: "Profit",
      value: costed ? amount(costed - cogs, "sales") : "—",
      sub: costed ? "before vendor funding" : "No recorded cost",
      tip:
        cost === null
          ? undefined
          : `On a recorded cost of ${formatCurrency2(cost)} a unit`,
    },
  ];
};
