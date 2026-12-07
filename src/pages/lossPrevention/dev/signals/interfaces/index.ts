/** A slide in the Cashiers, Lanes or Hours carousel. */
export type SlideId = "types" | "day" | "hour" | "lanes" | "cashiers" | "items";

/** One row of a share slide: this week's share of the lines and the share in the usual weeks. */
export interface ShareBar {
  key: string;
  label: string;
  share: number;
  usualShare: number;
  trans: number;
  total: number;
}
