// Utils
import { formatCurrency2 } from "../../../../../utils";
import { amount } from "../../utils/format";
import { plural } from "../../utils/lists";
import { sideOf } from "../../utils/report";
import { commonest, regularPrices, soldAs } from "../../utils/prices";
import { priceLabel } from "../../utils/priceTypes";

// Interfaces
import type { CompRow } from "../../../../../interfaces/itemComps";
import type { Figure, PairCodes, Sum } from "../../interfaces";
import type { DealItem, DealPrice } from "../interfaces";

/** A price row: price, type, units as a bar and a number, sales, off regular, and profit where there is a cost. */
export const PRICE_COLS = "grid grid-cols-[58px_minmax(72px,0.6fr)_minmax(0,1.4fr)_84px_58px_112px] gap-2.5 items-center px-2";
export const PRICE_COLS_NO_COST = "grid grid-cols-[58px_minmax(72px,0.6fr)_minmax(0,1.4fr)_84px_58px] gap-2.5 items-center px-2";

/** Prices this close are one price: a cent or two is rounding on a multi-buy or a weighed pack. */
const SAME_PRICE = 0.02;

const sumOf = (rows: CompRow[]): Sum =>
  rows.reduce(
    (t, r) => ({ sales: t.sales + r.sales, units: t.units + r.units, costed: t.costed + r.costed, cogs: t.cogs + r.cogs }),
    { sales: 0, units: 0, costed: 0, cogs: 0 },
  );

/** A price with fewer than this share of the item's units is a small one. */
const SMALL_SHARE = 0.03;

/** The most prices given a row of their own. */
const MOST_PRICES = 8;

/** Percent under the regular price these rows sold at, over the ones whose regular price is known. */
const offOf = (rows: CompRow[], regularOf: (r: CompRow) => number | null): number | null => {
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
const priceGroups = (rows: CompRow[], typeOf: (r: CompRow) => string): CompRow[][] => {
  const groups: CompRow[][] = [];
  const sorted = [...rows].sort((a, b) => typeOf(a).localeCompare(typeOf(b)) || a.paid - b.paid);
  for (const r of sorted) {
    const g = groups[groups.length - 1];
    if (g && typeOf(g[0]) === typeOf(r) && r.paid - g[0].paid <= SAME_PRICE + 1e-9) g.push(r);
    else groups.push([r]);
  }
  return groups;
};

/** The prices that sold most as they are, and the small ones as one row at the end. The main regular price is always kept. */
const foldSmall = (prices: DealPrice[], units: number): DealPrice[] => {
  const ranked = [...prices].sort((a, b) => b.units - a.units);
  const regular = ranked.find((p) => p.kind === "regular");
  const kept = new Set(ranked.slice(0, MOST_PRICES).filter((p) => p.units >= units * SMALL_SHARE));
  if (regular) kept.add(regular);
  const small = ranked.filter((p) => !kept.has(p));
  if (small.length < 2) return prices;
  const other = small.reduce(
    (t, p) => ({ ...t, sales: t.sales + p.sales, units: t.units + p.units, costed: t.costed + p.costed, cogs: t.cogs + p.cogs }),
    { key: "other", price: null, type: `${small.length} other prices`, kind: "other" as const, off: null, sales: 0, units: 0, costed: 0, cogs: 0 },
  );
  return [...prices.filter((p) => kept.has(p)), other];
};

/** Every compared item that sold at a deal price in these weeks, with the prices it sold at, most deal sales first. */
export const dealItems = (all: CompRow[], codes: PairCodes, names: Record<string, string>, store: string | null): DealItem[] => {
  const regularOf = regularPrices(all);
  const kindOf = (r: CompRow) => soldAs(r.priceType, r.paid, regularOf(r));
  const typeOf = (r: CompRow) => (kindOf(r) === "regular" ? "Regular" : priceLabel(r.priceType));
  const byCode = new Map<string, CompRow[]>();
  for (const r of all) {
    if (!sideOf(codes, r.code) || (store && r.store !== store)) continue;
    const rows = byCode.get(r.code);
    if (rows) rows.push(r);
    else byCode.set(r.code, [r]);
  }

  return [...byCode]
    .map(([code, every]): DealItem => {
      const groups = priceGroups(every, typeOf).map((rows) => ({ rows, sum: sumOf(rows) }));
      const sold = groups.filter((g) => g.sum.units > 0);
      const rows = sold.flatMap((g) => g.rows);
      const deals = rows.filter((r) => kindOf(r) === "deal");
      const prices = sold
        .map(({ rows: g, sum }): DealPrice => {
          const kind = kindOf(g[0]);
          const type = typeOf(g[0]);
          return {
            ...sum,
            key: `${type}|${g[0].paid}`,
            price: commonest(g.map((r) => ({ price: r.paid, units: r.units }))),
            type,
            kind,
            off: kind === "deal" ? offOf(g, regularOf) : null,
          };
        })
        .sort((a, b) => (b.price ?? 0) - (a.price ?? 0) || a.type.localeCompare(b.type));
      const regulars = rows.flatMap((r) => {
        const price = regularOf(r);
        return price && r.units > 0 ? [{ price, units: r.units }] : [];
      });
      const total = sumOf(rows);
      const costedUnits = rows.reduce((t, r) => (r.costed !== 0 ? t + r.units : t), 0);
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
        cost: costedUnits > 0 && total.cogs > 0 ? total.cogs / costedUnits : null,
        deal: sumOf(deals),
        dealOff: offOf(deals, regularOf),
        returned: groups.reduce((t, g) => (g.sum.units < 0 ? t - g.sum.units : t), 0),
      };
    })
    .filter((i) => i.deal.units > 0)
    .sort((a, b) => b.deal.sales - a.deal.sales);
};

/** A part as a whole percent of the total. */
export const partOf = (part: number, whole: number) => (whole > 0 ? `${Math.round((part / whole) * 100)}%` : "—");

/** The open item's four figures. */
export const dealFigures = ({ regular, cost, deal, dealOff, units, sales, costed, cogs, prices }: DealItem): Figure[] => {
  const average = deal.sales / deal.units;
  const deals = prices.filter((p) => p.kind === "deal").length;
  const range = regular && regular.high > regular.low ? `Regular price ${formatCurrency2(regular.low)} to ${formatCurrency2(regular.high)} across stores` : undefined;
  return [
    {
      key: "regular",
      label: "Regular price",
      value: regular ? formatCurrency2(regular.price) : "—",
      sub: !regular ? "No regular price on record" : cost === null ? "No recorded cost" : `Recorded cost ${formatCurrency2(cost)}`,
      tip: range,
    },
    {
      key: "average",
      label: "Avg deal price",
      value: formatCurrency2(average),
      sub: dealOff === null ? plural(deals, "deal price") : `${Math.round(dealOff)}% below regular`,
    },
    {
      key: "deal",
      label: "Sold on deal",
      value: partOf(deal.units, units),
      sub: `${amount(deal.units, "qty")} of ${plural(Math.round(units), "unit")} | ${amount(deal.sales, "sales")} of ${amount(sales, "sales")}`,
    },
    {
      key: "profit",
      label: "Profit",
      value: costed ? amount(costed - cogs, "sales") : "—",
      sub: costed ? "On recorded cost, before vendor funding" : "No cost is recorded for this item",
    },
  ];
};
