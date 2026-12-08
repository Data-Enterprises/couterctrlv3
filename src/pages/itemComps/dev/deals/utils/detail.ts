// Utils
import { soldRows, sumOf } from "../../utils/deals";
import { commonest, regularPrices, soldAs } from "../../utils/prices";
import { priceLabel } from "../../utils/priceTypes";

// Interfaces
import type { CompRow, CompWeek } from "../../../../../interfaces/itemComps";
import type { DayRange } from "../../interfaces";
import type { DealStore, DealWeek } from "../interfaces";

/** One item's rows in some weeks, without the prices that only came back, and what each counts as. */
const itemRows = (all: CompRow[], code: string, store: string | null) => {
  const regularOf = regularPrices(all);
  const kindOf = (r: CompRow) => soldAs(r.priceType, r.paid, regularOf(r));
  const typeOf = (r: CompRow) =>
    kindOf(r) === "regular" ? "Regular" : priceLabel(r.priceType);
  const rows = soldRows(
    all.filter((r) => r.code === code && (!store || r.store === store)),
    typeOf,
  );
  return { rows, regularOf, onDeal: (r: CompRow) => kindOf(r) === "deal" };
};

/** The item week by week: how many went on deal, how many didn't, and the average price paid. */
export const dealWeeks = (
  weeks: Record<string, CompWeek>,
  days: DayRange[],
  code: string,
  store: string | null,
): DealWeek[] => {
  const { rows, onDeal } = itemRows(
    days.flatMap((d) => weeks[d.end]?.rows ?? []),
    code,
    store,
  );
  const sold = new Set(rows);
  return days.map((d) => {
    const week = (weeks[d.end]?.rows ?? []).filter((r) => sold.has(r));
    const all = sumOf(week);
    const deal = sumOf(week.filter(onDeal)).units;
    return {
      days: d,
      deal: Math.max(0, deal),
      rest: Math.max(0, all.units - deal),
      price: all.units > 0 ? all.sales / all.units : null,
    };
  });
};

/** The item at every store that sold it, most units on deal first. */
export const dealStores = (all: CompRow[], code: string): DealStore[] => {
  const { rows, regularOf, onDeal } = itemRows(all, code, null);
  const byStore = new Map<string, CompRow[]>();
  for (const r of rows) {
    const held = byStore.get(r.store);
    if (held) held.push(r);
    else byStore.set(r.store, [r]);
  }
  return [...byStore]
    .filter(([, own]) => sumOf(own).units > 0)
    .map(([key, own]) => {
      const deal = sumOf(own.filter(onDeal));
      const regulars = own.flatMap((r) => {
        const price = regularOf(r);
        return price && r.units > 0 ? [{ price, units: r.units }] : [];
      });
      return {
        key,
        deal: Math.max(0, deal.units),
        price: deal.units > 0 ? deal.sales / deal.units : null,
        regular: regulars.length ? commonest(regulars) : null,
      };
    })
    .sort((a, b) => b.deal - a.deal);
};
