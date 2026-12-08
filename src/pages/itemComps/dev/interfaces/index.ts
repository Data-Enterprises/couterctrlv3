// Interfaces
import type { Side } from "../../../../components-dev/compare/interfaces";
import type { CartPart, CartSums } from "../../../../interfaces/itemComps";
import type { PriceKind } from "../utils/priceTypes";

/** A run of days, both ends included, as yyyy-mm-dd. */
export interface DayRange {
  start: string;
  end: string;
}

/** The report's weeks and the same number before them. Oldest first. */
export interface CompPeriods {
  now: DayRange[];
  prior: DayRange[];
}

/** Which of the two periods a figure is from. */
export type Period = keyof CompPeriods;

/** The codes being compared. One in both lists is A's. */
export interface PairCodes {
  A: Set<string>;
  B: Set<string>;
  /** How many of B's items A took. */
  shared: number;
}

/** What some rows add up to. Margin is worked out on `costed`, the sales that have a cost. */
export interface Sum {
  sales: number;
  units: number;
  costed: number;
  cogs: number;
}

/** Each list's total. */
export type SideSums = Record<Side, Sum>;

/** A figure for each period. */
export type ByPeriod<T> = Record<Period, T>;

/** Where an item stands against the weeks before. An item that sold in either period is in exactly one. */
export type Bucket = "more" | "less" | "new" | "stopped";

/** One compared item, over the store picked or the whole group. */
export interface CompItem {
  code: string;
  name: string;
  side: Side;
  sums: ByPeriod<Sum>;
}

/** One week of the report. */
export interface WeekSums {
  days: DayRange;
  now: SideSums;
}

/** The figures behind the report's header and its Movement tab. */
export interface CompReport {
  lists: ByPeriod<SideSums>;
  weeks: WeekSums[];
  items: CompItem[];
}

/** A store in the left panel. */
export interface StoreSums {
  key: string;
  lists: ByPeriod<SideSums>;
}

/** Whether a period's weeks are all held. */
export type LoadState = "in" | "loading" | "failed";

/** How the load stands, by period and in weeks. */
export interface WeekLoad {
  state: ByPeriod<LoadState>;
  held: number;
  total: number;
}

/** One receipt, gathered from however many pages its lines came on. */
export interface Cart {
  store: string;
  items: number;
  spend: number;
  codes: Set<string>;
  /** Each list's price kinds in the cart; empty when it held none of the list. */
  kinds: Record<Side, Set<PriceKind>>;
}

/** Both lists' carts, for the store picked or the whole group. */
export interface BasketSums {
  A: Record<"all" | "deal" | "regular", CartSums>;
  B: Record<"all" | "deal" | "regular", CartSums>;
  both: number;
}

/** A row of a pair card, which opens its slide on the right. */
export interface PairRow<K extends string> {
  key: K;
  label: string;
  sub?: string;
  /** Null draws a dash. */
  values: Record<Side, Change | null>;
}

/** One week of the week chart. */
export interface WeekPair {
  days: DayRange;
  /** Null until it is in, drawn as a dash. */
  values: Record<Side, number | null>;
}

/** One week's carts. */
export interface WeekParts {
  days: DayRange;
  /** Null until all of the week is read. */
  parts: CartPart[] | null;
}

/** One store's carts. */
export interface StoreParts {
  key: string;
  parts: CartPart[];
  sums: BasketSums;
}

/** How far the receipts have got. */
export interface ReceiptLoad {
  /** Every week's receipts have been found, so `total` is all of them. */
  planned: boolean;
  weeks: number;
  read: number;
  total: number;
  /** Receipts left out because they didn't load, and whether a whole week's couldn't be found. */
  missing: number;
  lostWeek: boolean;
  done: boolean;
}

/** A change and which way it went: null is neither. */
export interface Change {
  text: string;
  up: boolean | null;
}

/** One figure in a row of them: what it is, what it is now, and one line on how it moved. */
export interface Figure {
  key: string;
  label: string;
  value: string;
  sub: string;
  /** A tag by the value, green up and red down. */
  change?: Change;
  /** The list it is about, as a dot by its label. */
  side?: Side;
  /** Hover text, where the line can't say it all. */
  tip?: string;
}

/** What one of the search card's two boxes holds. `file` is the CSV its UPCs came from. */
export interface BoxText {
  text: string;
  file: string | null;
}

/** A box as the search it asks for: a name, or UPCs and the name their list gets. */
export type BoxSearch = { kind: "name"; label: string } | { kind: "upcs"; label: string; name: string; upcs: string[] };
