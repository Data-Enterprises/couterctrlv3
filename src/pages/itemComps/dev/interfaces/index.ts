// Interfaces
import type { Side } from "../../../../components-dev/compare/interfaces";
import type {
  CartPart,
  CartSums,
  ListSearch,
} from "../../../../interfaces/itemComps";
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

/** The codes being compared. One in both lists counts for the smaller list only. */
export interface PairCodes {
  A: Set<string>;
  B: Set<string>;
  /** How many were in both, and the list they count for. */
  shared: number;
  keeper: Side;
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

/** Where an item stands against the weeks before. An item that sold is in one at most: the same as before is in none. */
export type Bucket = "more" | "less" | "new" | "stopped";

/** One compared item, over the store picked or the whole group. */
export interface CompItem {
  code: string;
  name: string;
  side: Side;
  sums: ByPeriod<Sum>;
}

/** One week of either period. */
export interface WeekSums {
  days: DayRange;
  sums: SideSums;
}

/** The figures behind the report's header and its Summary and Movement tabs. */
export interface CompReport {
  lists: ByPeriod<SideSums>;
  weeks: ByPeriod<WeekSums[]>;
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
  /** Each value's change on the prior weeks, under it. */
  changes?: Record<Side, Moved>;
}

/** One week of the week chart. */
export interface WeekPair {
  days: DayRange;
  /** Null until it is in, drawn as a dash. */
  values: Record<Side, number | null>;
}

/** One line of the line chart, in its colour. */
export interface ChartLine {
  name: string;
  /** Its dots and its key, then the line itself. */
  fill: string;
  stroke: string;
}

/** One week of the line chart, with a value for each line: null where there is none. */
export interface ChartWeek {
  days: DayRange;
  values: (number | null)[];
  /** A figure under the week, over its date. */
  under?: string;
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

/** A change on the prior weeks: "loading" until they are in, and undefined with nothing to compare against. */
export type Moved = Change | "loading" | undefined;

/** What a tooltip reads out: a title, then a line a figure. With `pair`, each line has a value for each list. */
export interface Readout {
  title: string;
  pair?: boolean;
  rows: { label: string; values: Change[] }[];
}

/** One figure in a row of them: what it is, what it is now, and one line on how it moved. */
export interface Figure {
  key: string;
  label: string;
  value: string;
  sub: string;
  /** A tag by the value, green up and red down. */
  change?: Moved;
  /** For a value that is one figure for each list: each one's change, before `sub`. */
  changes?: Moved[];
  /** The list it is about, as a dot by its label. */
  side?: Side;
  /** Hover text, where the line can't say it all. */
  tip?: string;
}

/** A CSV of UPCs. On the search card, each list's name picks its items out of it. */
export interface UpcFile {
  name: string;
  upcs: string[];
  /** Each list's own UPCs, by name, when the file has a List column. */
  lists: Record<string, string[]>;
  /** Whether Excel cut any of the UPCs short. */
  cutShort: boolean;
  /** Why it can't be used, or null. */
  error: string | null;
}

/** A box on the search card as the search it asks for: names, UPCs and the name their list gets, or why it can't be searched. */
export type BoxSearch =
  | { kind: "names"; names: string[] }
  | {
      kind: "upcs";
      label: string;
      name: string;
      upcs: string[];
      listed: boolean;
    }
  | { kind: "bad"; why: string };

/** Why a box's search can't go on to the lists, with other names to try. */
export interface BoxProblem {
  text: string;
  /** The name that found nothing, and shorter forms of it. */
  name?: string;
  forms?: string[];
  /** What was asked, as `askedFor` writes it. The problem goes once that changes. */
  asked: string;
}

/** What a box's search came to: its searches, or what is wrong. Null when the user signed out meanwhile. */
export type BoxAnswer = ListSearch[] | Omit<BoxProblem, "asked"> | null;

/** One price an item sold at, with the ones close to it, in every store that charged them, or the small ones together. */
export interface DealPrice extends Sum {
  key: string;
  /** The one that sold most. Null for the small prices together, whose `type` says how many there are. */
  price: number | null;
  low: number;
  high: number;
  /** How many prices are in it. */
  count: number;
  type: string;
  kind: PriceKind;
  /** Percent under the regular price where each unit sold, or null when that isn't known. */
  off: number | null;
  /** Profit on one unit, before vendor funding, or null with no cost. */
  each: number | null;
}

/** An item and the prices it sold at in the report's weeks, highest first. Its totals are those prices', without returns. */
export interface DealItem extends Sum {
  code: string;
  name: string;
  side: Side;
  prices: DealPrice[];
  /** The regular price most of its units were up against, and the lowest and highest across stores. */
  regular: { price: number; low: number; high: number } | null;
  /** Recorded cost of one unit, or null with none. */
  cost: number | null;
  deal: Sum;
  /** How far under the regular price its deal units sold, in percent, or null when that isn't known. */
  dealOff: number | null;
  /** Units at prices that only came back, left out of the rest. */
  returned: number;
}

export type MeasureKey = "spend" | "items" | "small";

/** Something measured on a set of carts. */
export interface CartMeasure {
  key: MeasureKey;
  label: string;
  sub: string;
  /** Null with no carts to measure. */
  of: (sums: CartSums) => number | null;
  show: (v: number) => string;
  /** Deal carts less regular ones. */
  gap: (v: number) => Change;
}

/** Something bought alongside the lists: how many of each list's carts held it, and the percent of them. */
export interface AlongItem {
  code: string;
  name: string;
  carts: Record<Side, number>;
  /** Percent of each list's carts. Null for a list with no carts. */
  share: Record<Side, number | null>;
}

/** How the items are listed: most common in either, or only those leaning to one list. */
export type AlongSort = "common" | Side;

/** What a row stands for: a vendor that delivers itself, the warehouse, or the sales with no vendor name. */
export type VendorKind = "direct" | "warehouse" | "none";

/** What some vendors sold, and the part of it that has a usable recorded cost, with that cost. */
export type VendorTotal = Pick<Sum, "sales" | "costed" | "cogs">;

/** The same over the report's weeks and the weeks before. */
export interface VendorTotals extends VendorTotal {
  prior: VendorTotal;
}

/** A vendor over the report's weeks, for the store picked or the whole group. One that has stopped selling since the weeks before has no sales. */
export interface VendorSums extends VendorTotals {
  key: string;
  name: string;
  kind: VendorKind;
  /** The lists it supplied in these weeks. */
  lists: Side[];
}
