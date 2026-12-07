// Utils
import { applyStoreNumberToName, numbersByStoreId } from "../../../../utils/storeIdentity";

// Interfaces
import type { Store } from "../../../../interfaces";
import type { CompMetric, CompStore } from "../../../../interfaces/itemComps";
import type { Change } from "../interfaces";

/** A total as whole dollars, or whole units. */
export const amount = (v: number, metric: CompMetric) => {
  const n = Math.round(v);
  const digits = Math.abs(n).toLocaleString("en-US");
  return `${n < 0 ? "-" : ""}${metric === "sales" ? "$" : ""}${digits}`;
};

/** A change, always with its sign. */
export const signedAmount = (v: number, metric: CompMetric) => `${v >= 0 ? "+" : "-"}${amount(Math.abs(v), metric)}`;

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

/** Each shop's name as the user knows it, with two shops on one storeid told apart. */
export const storeLabels = (stores: Record<string, CompStore>, assigned: Store[]): Record<string, string> => {
  const numbers = numbersByStoreId(
    Object.values(stores),
    (s) => s.storeid,
    (s) => s.number,
  );
  return Object.fromEntries(
    Object.entries(stores).map(([key, s]) => {
      const name = assigned.find((a) => a.storeid === s.storeid)?.store_name ?? s.name ?? String(s.storeid);
      return [key, applyStoreNumberToName(name, s.number, numbers[s.storeid])];
    }),
  );
};
