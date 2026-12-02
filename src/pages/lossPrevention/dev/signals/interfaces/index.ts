// Interfaces
import type { LpMetric } from "../../../../../features/dev/devLossPreventionSlice";

/** A slide in the Cashiers, Lanes or Hours carousel. */
export type SlideId = "types" | "day" | "hour" | "lanes" | "cashiers" | "items";

/** One bar: a key and label, this week's figure and its usual. */
export interface BarRow {
  key: string;
  label: string;
  now: number;
  usual: number;
  /** Set when this row is measured apart from the rest: No Sale on the Types slide is in qty. */
  unit?: LpMetric;
}

/** One row of a share slide: this week's share of the lines and the share in the usual weeks. */
export interface ShareBar {
  key: string;
  label: string;
  share: number;
  usualShare: number;
  trans: number;
  total: number;
}

/** One item on the exception lines: its quantity and dollars this week, and its quantity in a usual week. */
export interface ItemRow {
  key: string;
  label: string;
  upc: string;
  type: string;
  qty: number;
  usualQty: number;
  total: number;
  /** Not on these exceptions at all in the usual weeks. */
  isNew: boolean;
}
