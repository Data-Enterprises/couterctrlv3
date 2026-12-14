// Utils
import { commonest, regularPrices, soldAs } from "./prices";
import { priceLabel } from "./priceTypes";
import { sideOf } from "./report";

// Interfaces
import type { CompRow } from "../../../../interfaces/itemComps";
import type { DealItem, DealPrice, PairCodes, Sum } from "../interfaces";

/** Prices this close are one price: a cent or two is rounding on a multi-buy or a weighed pack. */
export const SAME_PRICE = 0.02;

/** Prices of one type within this share of the one that sold most are one deal: each store rounds a multi-buy its own way. */
const NEAR = 0.03;

export const sumOf = (rows: CompRow[]): Sum =>
  rows.reduce(
    (t, r) => ({
      sales: t.sales + r.sales,
      units: t.units + r.units,
      costed: t.costed + r.costed,
      cogs: t.cogs + r.cogs,
    }),
    { sales: 0, units: 0, costed: 0, cogs: 0 },
  );

/** A price with fewer than this share of the item's units is a small one. */
const SMALL_SHARE = 0.03;

/** The most prices given a row of their own. */
const MOST_PRICES = 8;

/** Percent under the regular price these rows sold at, over the ones whose regular price is known. */
const offOf = (
  rows: CompRow[],
  regularOf: (r: CompRow) => number | null,
): number | null => {
  let sales = 0;
  let full = 0;
  for (const r of rows) {
    const regular = regularOf(r);
    if (!regular || r.units <= 0) continue;
    sales += r.sales;
    full += regular * r.units;
  }
  return full > 0 ? (1 - sales / full) * 100 : null;
};

/** One item's rows by price, every store together. `typeOf` is the price type a row counts as. */
const priceGroups = (
  rows: CompRow[],
  typeOf: (r: CompRow) => string,
): CompRow[][] => {
  const groups: CompRow[][] = [];
  const sorted = [...rows].sort(
    (a, b) => typeOf(a).localeCompare(typeOf(b)) || a.paid - b.paid,
  );
  for (const r of sorted) {
    const g = groups[groups.length - 1];
    if (
      g &&
      typeOf(g[0]) === typeOf(r) &&
      r.paid - g[0].paid <= SAME_PRICE + 1e-9
    )
      g.push(r);
    else groups.push([r]);
  }
  return groups;
};

/** An item's rows without the prices that only came back. */
export const soldRows = (
  rows: CompRow[],
  typeOf: (r: CompRow) => string,
): CompRow[] =>
  priceGroups(rows, typeOf)
    .filter((g) => sumOf(g).units > 0)
    .flat();

/** Prices gathered around the ones that sold most. */
const nearPrices = (
  groups: CompRow[][],
  typeOf: (r: CompRow) => string,
): CompRow[][][] => {
  const priceOf = (g: CompRow[]) =>
    commonest(g.map((r) => ({ price: r.paid, units: r.units })));
  let left = groups
    .map((rows) => ({
      rows,
      type: typeOf(rows[0]),
      price: priceOf(rows),
      units: sumOf(rows).units,
    }))
    .sort((a, b) => b.units - a.units);
  const bands: CompRow[][][] = [];
  while (left.length) {
    const best = left[0];
    const reach = Math.max(SAME_PRICE, best.price * NEAR) + 1e-9;
    const near = left.filter(
      (g) => g.type === best.type && Math.abs(g.price - best.price) <= reach,
    );
    bands.push(near.map((g) => g.rows));
    left = left.filter((g) => !near.includes(g));
  }
  return bands;
};

/** Profit on one unit, over the units that have a cost. */
const eachOf = (rows: CompRow[]): number | null => {
  const costed = rows.filter((r) => r.costed !== 0);
  const { units, costed: sales, cogs } = sumOf(costed);
  return units > 0 ? (sales - cogs) / units : null;
};

/** The prices that sold most as they are, and the small ones as one row at the end. The main regular price is always kept. */
const foldSmall = (
  prices: (DealPrice & { rows: CompRow[] })[],
  units: number,
): DealPrice[] => {
  const ranked = [...prices].sort((a, b) => b.units - a.units);
  const regular = ranked.find((p) => p.kind === "regular");
  const kept = new Set(
    ranked.slice(0, MOST_PRICES).filter((p) => p.units >= units * SMALL_SHARE),
  );
  if (regular) kept.add(regular);
  const small = ranked.filter((p) => !kept.has(p));
  if (small.length < 2) return prices;
  const rows = small.flatMap((p) => p.rows);
  const count = small.reduce((t, p) => t + p.count, 0);
  const other: DealPrice = {
    ...sumOf(rows),
    key: "other",
    price: null,
    low: Math.min(...small.map((p) => p.low)),
    high: Math.max(...small.map((p) => p.high)),
    count,
    type: `${count} prices`,
    kind: "other",
    off: null,
    each: eachOf(rows),
  };
  return [...prices.filter((p) => kept.has(p)), other];
};

/** Every compared item that sold in these weeks, on deal or not, with the prices it sold at. */
export const pricedItems = (
  all: CompRow[],
  codes: PairCodes,
  names: Record<string, string>,
  store: string | null,
): DealItem[] => {
  const regularOf = regularPrices(all);
  const kindOf = (r: CompRow) => soldAs(r.priceType, r.paid, regularOf(r));
  const typeOf = (r: CompRow) =>
    kindOf(r) === "regular" ? "Regular" : priceLabel(r.priceType);
  const byCode = new Map<string, CompRow[]>();
  for (const r of all) {
    if (!sideOf(codes, r.code) || (store && r.store !== store)) continue;
    const rows = byCode.get(r.code);
    if (rows) rows.push(r);
    else byCode.set(r.code, [r]);
  }

  return [...byCode]
    .map(([code, every]): DealItem => {
      const groups = priceGroups(every, typeOf).map((rows) => ({
        rows,
        sum: sumOf(rows),
      }));
      const sold = groups.filter((g) => g.sum.units > 0);
      const rows = sold.flatMap((g) => g.rows);
      const deals = rows.filter((r) => kindOf(r) === "deal");
      const near = nearPrices(
        sold.map((g) => g.rows),
        typeOf,
      );
      const prices = near
        .map((band) => {
          const g = band.flat();
          const kind = kindOf(g[0]);
          const type = typeOf(g[0]);
          const price = commonest(
            g.map((r) => ({ price: r.paid, units: r.units })),
          );
          return {
            ...sumOf(g),
            rows: g,
            key: `${type}|${price}`,
            price,
            low: Math.min(...g.map((r) => r.paid)),
            high: Math.max(...g.map((r) => r.paid)),
            count: band.length,
            type,
            kind,
            off: kind === "deal" ? offOf(g, regularOf) : null,
            each: eachOf(g),
          };
        })
        .sort((a, b) => b.price - a.price || a.type.localeCompare(b.type));
      const regulars = rows.flatMap((r) => {
        const price = regularOf(r);
        return price && r.units > 0 ? [{ price, units: r.units }] : [];
      });
      const total = sumOf(rows);
      const costedUnits = rows.reduce(
        (t, r) => (r.costed !== 0 ? t + r.units : t),
        0,
      );
      return {
        ...total,
        code,
        name: names[code] ?? code,
        side: sideOf(codes, code) ?? "A",
        prices: foldSmall(prices, total.units),
        regular: regulars.length
          ? {
              price: commonest(regulars),
              low: Math.min(...regulars.map((r) => r.price)),
              high: Math.max(...regulars.map((r) => r.price)),
            }
          : null,
        cost:
          costedUnits > 0 && total.cogs > 0 ? total.cogs / costedUnits : null,
        deal: sumOf(deals),
        dealOff: offOf(deals, regularOf),
        returned: groups.reduce(
          (t, g) => (g.sum.units < 0 ? t - g.sum.units : t),
          0,
        ),
      };
    })
    .filter((i) => i.units > 0);
};

/** Of these items, the ones that sold at a deal price, most deal sales first. */
export const onDealFirst = (items: DealItem[]) =>
  items
    .filter((i) => i.deal.units > 0)
    .sort((a, b) => b.deal.sales - a.deal.sales);

/** The ones that sold at a deal price, most deal sales first. */
export const dealItems = (...args: Parameters<typeof pricedItems>) =>
  onDealFirst(pricedItems(...args));

/** A part as a whole percent of the total. */
export const partOf = (part: number, whole: number) =>
  whole > 0 ? `${Math.round((part / whole) * 100)}%` : "—";

/** Nothing sold. */
const NO_SUM: Sum = { sales: 0, units: 0, costed: 0, cogs: 0 };

/** An item that didn't sell at all in these weeks. */
const unsold = ({ code, name, side }: DealItem): DealItem => ({
  ...NO_SUM,
  code,
  name,
  side,
  prices: [],
  regular: null,
  cost: null,
  deal: NO_SUM,
  dealOff: null,
  returned: 0,
});

/** The items on deal in the weeks before and not in these, as they sold in these (nothing, if not at all), most deal sales before first. `now` is every item that sold in these weeks. */
export const stoppedDeals = (
  now: DealItem[],
  before: Partial<Record<string, DealItem>>,
): DealItem[] => {
  const byCode = new Map(now.map((i) => [i.code, i]));
  return Object.values(before)
    .filter(
      (i): i is DealItem =>
        !!i && i.deal.units > 0 && !(byCode.get(i.code)?.deal.units ?? 0),
    )
    .sort((a, b) => b.deal.sales - a.deal.sales)
    .map((i) => byCode.get(i.code) ?? unsold(i));
};
