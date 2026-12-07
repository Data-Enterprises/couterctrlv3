// Utils
import { applyStoreNumberToName, numbersByStoreId } from "../../../../utils/storeIdentity";

// Interfaces
import type { Store } from "../../../../interfaces";
import type { CompMetric, CompStore } from "../../../../interfaces/itemComps";

/** A total as whole dollars, or whole units. */
export const amount = (v: number, metric: CompMetric) => {
  const n = Math.round(v);
  const digits = Math.abs(n).toLocaleString("en-US");
  return `${n < 0 ? "-" : ""}${metric === "sales" ? "$" : ""}${digits}`;
};

/** A change, always with its sign. */
export const signedAmount = (v: number, metric: CompMetric) => `${v >= 0 ? "+" : "-"}${amount(Math.abs(v), metric)}`;

/** "+3.2", "-0.4". */
export const signed1 = (v: number) => `${v >= 0 ? "+" : "-"}${Math.abs(v).toFixed(1)}`;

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
