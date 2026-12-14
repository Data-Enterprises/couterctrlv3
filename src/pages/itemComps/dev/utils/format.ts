// Utils
import {
  applyStoreNumberToName,
  numbersByStoreId,
} from "../../../../utils/storeIdentity";
import { WEEKS } from "./weeks";

// Interfaces
import type { Store } from "../../../../interfaces";
import type { CompMetric, CompStore } from "../../../../interfaces/itemComps";
import type { ByPeriod, Change, LoadState, Moved } from "../interfaces";

/** A total as whole dollars, or whole units. */
export const amount = (v: number, metric: CompMetric) => {
  const n = Math.round(v);
  const digits = Math.abs(n).toLocaleString("en-US");
  return `${n < 0 ? "-" : ""}${metric === "sales" ? "$" : ""}${digits}`;
};

/** An amount short enough to sit on a column: "$52k", "$2.5k", "900", "$1.2M". */
export const shortAmount = (v: number, metric: CompMetric) => {
  const size = Math.abs(v);
  if (size < 999.5) return amount(Math.round(v), metric);
  const [unit, letter] = size < 999500 ? [1000, "k"] : [1000000, "M"];
  const short = (size / unit).toFixed(size / unit < 9.95 ? 1 : 0);
  return `${v < 0 ? "-" : ""}${metric === "qty" ? "" : "$"}${Number(short)}${letter}`;
};

/** An amount in full, or short from a million, which is wider than its column. */
export const fitAmount = (v: number, metric: CompMetric) =>
  Math.abs(v) < 999500 ? amount(v, metric) : shortAmount(v, metric);

/** An amount beside the end of its line, to one more figure than `shortAmount`: "$56.0k", "1,240". */
export const endAmount = (v: number, metric: CompMetric) => {
  const size = Math.abs(v);
  if (size < (metric === "qty" ? 9999.5 : 999.5)) return amount(v, metric);
  const [unit, letter] = size < 999500 ? [1000, "k"] : [1000000, "M"];
  const short = (size / unit).toFixed(size / unit < 99.95 ? 1 : 0);
  return `${v < 0 ? "-" : ""}${metric === "qty" ? "" : "$"}${short}${letter}`;
};

/** An amount on a chart's scale, never rounded off its line: "$12.5k", "2.5". */
export const tickAmount = (v: number, metric: CompMetric) => {
  const size = Math.abs(v);
  const [unit, letter] =
    size < 1000 ? [1, ""] : size < 1000000 ? [1000, "k"] : [1000000, "M"];
  return `${v < 0 ? "-" : ""}${metric === "qty" ? "" : "$"}${Number((size / unit).toFixed(2))}${letter}`;
};

/** A period's total as an average week, with a decimal for an item that sells only a few. */
export const weekly = (total: number, metric: CompMetric) => {
  const week = total / WEEKS;
  return metric === "qty" && Math.abs(week) < 10
    ? String(Number(week.toFixed(1)))
    : fitAmount(week, metric);
};

/** A change with its sign, which one that rounds to nothing doesn't have. */
export const signedAmount = (v: number, metric: CompMetric) => {
  const size = Math.abs(v);
  return `${Math.round(size) ? (v > 0 ? "+" : "-") : ""}${amount(size, metric)}`;
};

/** "+3.2", "-0.4", and "0.0" for anything that rounds to it. */
export const signed1 = (v: number) => {
  const digits = Math.abs(v).toFixed(1);
  return digits === "0.0" ? digits : `${v > 0 ? "+" : "-"}${digits}`;
};

/** A change as text and its direction, which is neither when it rounds to nothing. */
export const changeIn = (v: number, unit: string): Change => {
  const text = signed1(v);
  return { text: `${text}${unit}`, up: text === "0.0" ? null : v > 0 };
};

/** "vs prior $22,000", or that it is still loading or didn't load. */
export const wasLine = ({ prior }: ByPeriod<LoadState>, was: string) =>
  prior === "in"
    ? `vs prior ${was}`
    : prior === "loading"
      ? "Prior loading"
      : "Prior didn't load";

/** Profit and margin are price less recorded cost: what a vendor pays toward a deal is nowhere in the sales. */
export const NO_FUNDING = "No vendor funding on record";

/** The change on the weeks before, once they are in and there is something to compare against. */
export const changeOf = (
  { prior }: Pick<ByPeriod<LoadState>, "prior">,
  change: number | null,
  unit: string,
): Moved =>
  prior === "loading"
    ? "loading"
    : prior === "in" && change !== null
      ? changeIn(change, unit)
      : undefined;

/** A change with no colour, for a price: lower is neither good nor bad. */
export const uncoloured = (change: Moved): Moved =>
  change && change !== "loading" ? { ...change, up: null } : change;

/** Each shop's name as the user knows it, with two shops on one storeid told apart. */
export const storeLabels = (
  stores: Record<string, CompStore>,
  assigned: Store[],
): Record<string, string> => {
  const numbers = numbersByStoreId(
    Object.values(stores),
    (s) => s.storeid,
    (s) => s.number,
  );
  return Object.fromEntries(
    Object.entries(stores).map(([key, s]) => {
      const name =
        assigned.find((a) => a.storeid === s.storeid)?.store_name ??
        s.name ??
        String(s.storeid);
      return [key, applyStoreNumberToName(name, s.number, numbers[s.storeid])];
    }),
  );
};
