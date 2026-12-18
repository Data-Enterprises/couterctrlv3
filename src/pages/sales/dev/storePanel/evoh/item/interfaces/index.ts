/** One week, or one day of it: what came in, what sold and at what price, and
 *  the count left at the end of it. */
export interface MovementLine {
  label: string;
  received: number;
  sold: number;
  /** Null when none sold. */
  price: number | null;
  count: number;
}

export interface MovementWeek extends MovementLine {
  /** Newest first, as the weeks are. */
  days: MovementLine[];
}

/** Where an item stands among its sub dept's items with stock left. */
export interface DeptStanding {
  rank: number;
  items: number;
  /** What those items are worth, and the item's percent of it. */
  value: number;
  share: number;
}
