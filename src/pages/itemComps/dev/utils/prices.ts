// Utils
import { priceKind, type PriceKind } from "./priceTypes";

// Interfaces
import type { CompRow } from "../../../../interfaces/itemComps";
import type { PairCodes } from "../interfaces";

/** The register adds about 10% to the price on file at some stores. Under this it is only coupons and rounding. */
const ADDS_AT_REGISTER = 1.05;

/** The price types whose `price` is what was charged, not the regular price. */
const POSTED_IS_PAID = new Set([
  "Regular",
  "Sale",
  "Managers Special",
  "Sale Override",
]);

/** Within this of the regular price is the regular price: rounding, not a discount. */
const AT_REGULAR = 0.02;

/** What each store charges for each dollar on file, from its regular-price rows. */
const registerRates = (rows: CompRow[]): Map<string, number> => {
  const sums = new Map<string, { paid: number; posted: number }>();
  for (const r of rows) {
    if (r.priceType !== "REG" || r.posted <= 0 || r.units <= 0) continue;
    const s = sums.get(r.store) ?? { paid: 0, posted: 0 };
    s.paid += r.sales;
    s.posted += r.posted * r.units;
    sums.set(r.store, s);
  }
  return new Map(
    [...sums].map(([store, s]) => [
      store,
      s.paid / s.posted >= ADDS_AT_REGISTER ? s.paid / s.posted : 1,
    ]),
  );
};

/** The price most units sold at. */
export const commonest = (
  pairs: { price: number; units: number }[],
): number => {
  const units = new Map<string, number>();
  for (const p of pairs)
    units.set(
      p.price.toFixed(2),
      (units.get(p.price.toFixed(2)) ?? 0) + p.units,
    );
  return Number([...units].reduce((a, b) => (b[1] > a[1] ? b : a))[0]);
};

/** The regular price each row was up against, or null when it isn't known. */
export const regularPrices = (
  rows: CompRow[],
): ((r: CompRow) => number | null) => {
  const rates = registerRates(rows);
  // What each item sold at off deal in each store, for where the price on file is the one charged.
  const offDeal = new Map<string, { price: number; units: number }[]>();
  for (const r of rows) {
    if (priceKind(r.priceType) !== "regular" || r.units <= 0) continue;
    const key = `${r.store}|${r.code}`;
    const held = offDeal.get(key);
    if (held) held.push({ price: r.paid, units: r.units });
    else offDeal.set(key, [{ price: r.paid, units: r.units }]);
  }
  const atStore = new Map(
    [...offDeal].map(([key, pairs]) => [key, commonest(pairs)]),
  );
  return (r) => {
    const seen = atStore.get(`${r.store}|${r.code}`) ?? null;
    if (POSTED_IS_PAID.has(r.priceType)) return seen;
    if (priceKind(r.priceType) === "other" || r.posted <= 0) return null;
    const onFile = Math.round(r.posted * (rates.get(r.store) ?? 1) * 100) / 100;
    // A deal charged at the price on file: some stores file the deal's price, so what it sold at off deal decides.
    const filedDeal =
      priceKind(r.priceType) === "deal" && r.paid >= onFile - AT_REGULAR - 1e-9;
    return filedDeal && seen && seen > onFile ? seen : onFile;
  };
};

/** What a sale counts as. A deal type that charged the regular price, or more, took nothing off, so it is regular. */
export const soldAs = (
  type: string,
  paid: number,
  regular: number | null,
): PriceKind => {
  const kind = priceKind(type);
  return kind === "deal" && regular && paid >= regular - AT_REGULAR - 1e-9
    ? "regular"
    : kind;
};

/** The regular price of each item at each store, by `store|code`: the one most of its units were up against. */
export const regularAt = (rows: CompRow[]): Map<string, number> => {
  const regularOf = regularPrices(rows);
  const pairs = new Map<string, { price: number; units: number }[]>();
  for (const r of rows) {
    const price = regularOf(r);
    if (!price || r.units <= 0) continue;
    const key = `${r.store}|${r.code}`;
    const held = pairs.get(key);
    if (held) held.push({ price, units: r.units });
    else pairs.set(key, [{ price, units: r.units }]);
  }
  return new Map([...pairs].map(([key, p]) => [key, commonest(p)]));
};

/** The two lists' regular prices as the server takes them, `storeid|store_number|code` to a price. */
export const listPrices = (
  rows: CompRow[],
  { A, B }: PairCodes,
): Record<string, number> =>
  Object.fromEntries(
    [...regularAt(rows)].filter(([key]) => {
      const code = key.slice(key.lastIndexOf("|") + 1);
      return A.has(code) || B.has(code);
    }),
  );
