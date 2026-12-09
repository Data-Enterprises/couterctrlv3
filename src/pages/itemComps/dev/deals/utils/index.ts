// Utils
import { formatCurrency2 } from "../../../../../utils";
import { partOf, SAME_PRICE } from "../../utils/deals";
import {
  amount,
  changeOf,
  NO_FUNDING,
  uncoloured,
  wasLine,
} from "../../utils/format";
import { plural } from "../../utils/lists";
import { changePct } from "../../utils/report";

// Interfaces
import type {
  ByPeriod,
  DealItem,
  DealPrice,
  Figure,
  LoadState,
  Moved,
} from "../../interfaces";

/** A price row: the price over its type, units as a bar and a number, sales, and profit on each where there is a cost. */
export const PRICE_COLS =
  "grid grid-cols-[124px_minmax(0,1fr)_72px_82px] gap-3 items-center px-2";
export const PRICE_COLS_NO_COST =
  "grid grid-cols-[124px_minmax(0,1fr)_72px] gap-3 items-center px-2";

/** A store row: its name, units on deal as a bar and a number, its regular price, and its average deal price. The two that move are over their change. */
export const STORE_COLS =
  "grid grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)_64px_78px] gap-3 items-center px-2";

/** A row's price, or the lowest and highest in it once they are more than rounding apart. */
export const priceText = ({ price, low, high }: DealPrice) =>
  price === null
    ? "Other"
    : high - low > SAME_PRICE * 2 + 1e-9
      ? `${formatCurrency2(low)} to ${formatCurrency2(high)}`
      : formatCurrency2(price);

/** How much went on deal, in whole percent. */
const onDeal = ({ deal, units }: DealItem) =>
  units > 0 ? Math.round((deal.units / units) * 100) : 0;

/** How much of its sales were on deal, in whole percent as `partOf` shows it. Null with no sales. */
export const dealSalesPct = ({ deal, sales }: DealItem) =>
  sales > 0 ? Math.round((deal.sales / sales) * 100) : null;

/** A change between two whole percents, in whole points. */
export const wholePoints = (
  state: ByPeriod<LoadState>,
  now: number | null,
  then: number | null,
): Moved => {
  if (state.prior !== "in" || now === null || then === null)
    return changeOf(state, null, " pts");
  const points = now - then;
  return {
    text: `${points > 0 ? "+" : ""}${points} pts`,
    up: points === 0 ? null : points > 0,
  };
};

/** The open item's four figures, each with its change. `before` is the same item in the weeks before, when it sold then. */
export const dealFigures = (
  item: DealItem,
  before: DealItem | undefined,
  state: ByPeriod<LoadState>,
): Figure[] => {
  const { regular, cost, deal, dealOff, units, costed, cogs } = item;
  const varies = regular !== null && regular.high > regular.low;
  // An item whose deal stopped has no deal price in these weeks.
  const price = deal.units > 0 ? deal.sales / deal.units : null;
  const was =
    before && before.deal.units > 0
      ? before.deal.sales / before.deal.units
      : null;
  const off =
    price === null
      ? "Not on deal"
      : dealOff === null
        ? "No regular price"
        : `${Math.round(dealOff)}% off`;
  const wasProfit = before?.costed ? before.costed - before.cogs : null;
  return [
    {
      key: "units",
      label: "Units",
      value: amount(units, "qty"),
      change: changeOf(state, changePct(units, before?.units ?? 0), "%"),
      sub: wasLine(state, amount(before?.units ?? 0, "qty")),
    },
    {
      key: "average",
      label: "Avg deal price",
      value: price === null ? "—" : formatCurrency2(price),
      change: uncoloured(
        changeOf(
          state,
          was === null || price === null ? null : changePct(price, was),
          "%",
        ),
      ),
      sub:
        state.prior === "in"
          ? `${off} | ${was === null ? "no prior deal" : `prior ${formatCurrency2(was)}`}`
          : off,
      tip: !regular
        ? undefined
        : varies
          ? `Regular price ${formatCurrency2(regular.low)} to ${formatCurrency2(regular.high)} across stores`
          : `Regular price ${formatCurrency2(regular.price)}`,
    },
    {
      key: "deal",
      label: "Sold on deal",
      value: partOf(deal.units, units),
      // Whole points, as the two percents are.
      change: wholePoints(
        state,
        onDeal(item),
        before ? onDeal(before) : null,
      ),
      sub: wasLine(state, before ? `${onDeal(before)}%` : "—"),
      tip: `${amount(deal.units, "qty")} of ${plural(Math.round(units), "unit")}`,
    },
    {
      key: "profit",
      label: "Profit",
      value: costed ? amount(costed - cogs, "sales") : "—",
      change: costed
        ? changeOf(
            state,
            wasProfit === null ? null : changePct(costed - cogs, wasProfit),
            "%",
          )
        : undefined,
      sub: costed
        ? `${NO_FUNDING} | ${state.prior === "in" ? `prior ${wasProfit === null ? "—" : amount(wasProfit, "sales")}` : wasLine(state, "—")}`
        : "No recorded cost",
      tip:
        cost === null
          ? undefined
          : `On a recorded cost of ${formatCurrency2(cost)} a unit | ${NO_FUNDING}`,
    },
  ];
};
