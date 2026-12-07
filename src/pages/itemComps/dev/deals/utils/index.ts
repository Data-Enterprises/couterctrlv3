// Utils
import { sideOf } from "../../utils/report";
import { commonest, regularPrices } from "../../utils/prices";
import { priceKind, priceLabel } from "../../utils/priceTypes";

// Interfaces
import type { CompRow } from "../../../../../interfaces/itemComps";
import type { PairCodes, Sum } from "../../interfaces";
import type { DealItem, DealPrice } from "../interfaces";

/** A price row: price, type, units, sales, off regular, and profit where there is a cost. */
export const PRICE_COLS =
  "grid grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)_minmax(0,1fr)_minmax(0,1.3fr)_minmax(0,1fr)_minmax(0,2fr)] gap-2.5 items-center px-2";
export const PRICE_COLS_NO_COST =
  "grid grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)_minmax(0,1fr)_minmax(0,1.3fr)_minmax(0,1fr)] gap-2.5 items-center px-2";

/** Prices this close are one price: a cent or two is rounding on a multi-buy or a weighed pack. */
const SAME_PRICE = 0.02;

const sumOf = (rows: CompRow[]): Sum =>
  rows.reduce(
    (t, r) => ({ sales: t.sales + r.sales, units: t.units + r.units, costed: t.costed + r.costed, cogs: t.cogs + r.cogs }),
    { sales: 0, units: 0, costed: 0, cogs: 0 },
  );

/** One item's prices. `regularOf` gives the regular price a row was up against. */
const pricesOf = (rows: CompRow[], regularOf: (r: CompRow) => number | null): DealPrice[] => {
  const groups: CompRow[][] = [];
  const sorted = [...rows].sort((a, b) => priceLabel(a.priceType).localeCompare(priceLabel(b.priceType)) || a.paid - b.paid);
  for (const r of sorted) {
    const g = groups[groups.length - 1];
    const same = g && priceLabel(g[0].priceType) === priceLabel(r.priceType) && r.paid - g[0].paid <= SAME_PRICE + 1e-9;
    if (same) g.push(r);
    else groups.push([r]);
  }
  return groups
    .map((g) => {
      const kind = priceKind(g[0].priceType);
      const known = g.flatMap((r) => {
        const regular = regularOf(r);
        return regular && r.units > 0 ? [{ sales: r.sales, full: regular * r.units }] : [];
      });
      const full = known.reduce((t, k) => t + k.full, 0);
      const price = commonest(g.map((r) => ({ price: r.paid, units: r.units })));
      const type = priceLabel(g[0].priceType);
      return {
        ...sumOf(g),
        key: `${type}|${g[0].paid}`,
        price,
        type,
        kind,
        off: kind === "deal" && full > 0 ? (1 - known.reduce((t, k) => t + k.sales, 0) / full) * 100 : null,
      };
    })
    .filter((p) => p.units !== 0 || p.sales !== 0)
    .sort((a, b) => b.price - a.price || a.type.localeCompare(b.type));
};

/** Every compared item that sold in these weeks with the prices it sold at, biggest seller first. */
export const dealItems = (all: CompRow[], codes: PairCodes, names: Record<string, string>, store: string | null): DealItem[] => {
  const regularOf = regularPrices(all);
  const byCode = new Map<string, CompRow[]>();
  for (const r of all) {
    if (!sideOf(codes, r.code) || (store && r.store !== store)) continue;
    const rows = byCode.get(r.code);
    if (rows) rows.push(r);
    else byCode.set(r.code, [r]);
  }

  return [...byCode]
    .map(([code, rows]): DealItem => {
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
        prices: pricesOf(rows, regularOf),
        regular: regulars.length
          ? {
              price: commonest(regulars),
              low: Math.min(...regulars.map((r) => r.price)),
              high: Math.max(...regulars.map((r) => r.price)),
            }
          : null,
        cost: costedUnits > 0 && total.cogs > 0 ? total.cogs / costedUnits : null,
        deal: sumOf(rows.filter((r) => priceKind(r.priceType) === "deal")),
      };
    })
    .filter((i) => i.prices.length)
    .sort((a, b) => b.sales - a.sales);
};

/** A part as a whole percent of the total. */
export const partOf = (part: number, whole: number) => (whole > 0 ? `${Math.round((part / whole) * 100)}%` : "—");
