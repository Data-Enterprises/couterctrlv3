// Hooks
import type { useEvohGrid } from "../hooks/grid";

/** What an item's count says: stock left, all sold, more sold than received,
 *  or nothing received at all. */
export type EvohFlag = "left" | "out" | "neg" | "none";

/**
 * One item sold in the searched week, with its last 14 days: received and sold
 * over the 14 days, cost and sold price from the week's own sales.
 */
export interface EvohRow {
  code: string;
  name: string;
  subDept: string;
  /** The figures are pounds rather than units. */
  weighed: boolean;
  received: number;
  sold: number;
  /** Received less sold. */
  count: number;
  /** Sold as a percent of received. Null when nothing was received. */
  sellThru: number | null;
  /** What one unit (or pound) is valued at: its cost, or its average sold
   *  price when it has no cost on file. */
  cost: number;
  noCost: boolean;
  /** The week's net sales over what it sold. */
  price: number;
  /** Count at cost. */
  value: number;
  /** Count at the average sold price. */
  priceValue: number;
  flag: EvohFlag;
}

/** A store-week on its way: its rows, how many reads have landed, and who to
 *  tell as the next ones do. */
export interface EvohReading {
  rows: Promise<EvohRow[]>;
  done: () => number;
  tell: Set<(done: number) => void>;
}

/** Every way the grid is narrowed besides its column filters: the five slides
 *  and the sell-through bands. */
export type EvohPick =
  "all" | "left" | "neg" | "none" | "cost" | "under50" | "under100" | "out";

/** The grid's columns that sort. */
export type EvohCol = "received" | "sold" | "count" | "sellThru" | "value";

/** One slide of the grid: its list in order, and the page of it showing. */
export interface EvohSlide {
  pick: EvohPick;
  label: string;
  rows: EvohRow[];
  page: EvohRow[];
}

/** What the grid is narrowed to, read by the Export window too. */
export interface EvohView {
  upc: string;
  name: string;
  depts: string[];
  pick: EvohPick;
}

/** The grid's filters and everything that follows from them. */
export type EvohGridState = ReturnType<typeof useEvohGrid>;

/** One sell-through band: what it holds, as the bars draw it. */
export interface EvohBand {
  pick: EvohPick;
  label: string;
  items: number;
  value: number;
  /** Its bar's width, against the biggest band. */
  width: number;
  bar: string;
}

/** What an export says about itself above its figures. */
export interface EvohFileAbout {
  store: string;
  /** The searched week, and the 14 days ending it, as yyyy-mm-dd. */
  week: { from: string; to: string };
  days: { from: string; to: string };
  /** What the list is narrowed to. */
  scope: string;
}

/** Units and pounds, never added together. */
export interface EvohAmounts {
  units: number;
  pounds: number;
}

/** The same average for items sold by the each and by the pound; null where
 *  there are none of that kind to average. */
export interface EvohPair {
  unit: number | null;
  pound: number | null;
}

/** The averages, all over items with stock left. */
export interface EvohAverages {
  items: number;
  cost: EvohPair;
  price: EvohPair;
  inventory: EvohPair;
  value: number | null;
}

/** What a set of rows comes to: the KPIs and the averages. */
export interface EvohTotals {
  items: number;
  /** Items with stock left, at cost and at the average sold price. */
  value: number;
  priceValue: number;
  /** The 14 days' units at each item's cost. */
  received: number;
  sold: number;
  receivedAmounts: EvohAmounts;
  soldAmounts: EvohAmounts;
  /** Zero or below: the items that sold more than they received. */
  negative: number;
  /** Sold as a percent of received, in money. Null with nothing received. */
  sellThru: number | null;
  negativeItems: number;
  noReceiverItems: number;
  averages: EvohAverages;
}
