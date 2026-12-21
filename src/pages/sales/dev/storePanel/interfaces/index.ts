// Interfaces
import type { TopItemPricePoint, TopItemRow } from "../../../../../api/topItems";
import type { DayDot, HourlySale, StockMovement, SubSale } from "../../../../../interfaces";
import type { PopupReadStatus } from "../../interfaces";
import type { DayMatchedTotals, LyWindow } from "../../utils/ledgerUtils";
import type { RecapItem } from "../summary/interfaces/index";

export type PopupTab =
  "subdept" | "hourly" | "comparison" | "topitems" | "evoh" | "dailyrecap";

/** The searched week and the weeks it is compared with. */
export interface WeekWindow {
  twStart: string;
  twEnd: string;
  lwStart: string;
  lwEnd: string;
  /** The full 7 calendar days of the searched week. */
  twRealDates: string[];
  lyWindow: LyWindow;
  lyWeekDates: string[];
  lyStart: string;
  lyEnd: string;
  lwWeekDates: string[];
}

/** The first and last day of each of the three weeks a store is read over. */
export type WeekSpans = Pick<
  WeekWindow,
  "twStart" | "twEnd" | "lwStart" | "lwEnd" | "lyStart" | "lyEnd"
>;

/** Last week's and last year's days that match this week's. */
export type MatchedDates = Pick<WeekWindow, "lwWeekDates" | "lyWeekDates">;

/** The store a panel is set against. Co-located stores share a storeid, so its
 *  rows are narrowed by number as well. */
export interface OtherStore {
  storeid: number;
  storeNumber: string;
}

/** A store's rows for this week, last week and last year. */
export interface Weeks<T> {
  tw: T[];
  lw: T[];
  ly: T[];
}

/** The KPI strip's date lines: the week, or the picked day. */
export interface DateLabels {
  twDateLabel: string;
  lwDateLabel: string;
  lyDateLabel: string;
}

/** The KPI strip's figures for the week or the picked day. */
export interface HeaderTotals {
  activeDay: DayDot | null | undefined;
  weekTotals: DayMatchedTotals;
  headerTwTotal: number;
  headerLwTotal: number | null;
  headerLyTotal: number | null;
  headerHasLW: boolean;
  headerHasLY: boolean;
  headerVsLWPct: number | null;
  headerVsLYPct: number | null;
  headerLYDays: number;
  headerLWDays: number;
  headerDays: number;
  noLyHistory: boolean;
}

/**
 * One store-week's top items, all three windows.
 *
 * The baselines are held WITH the rows rather than beside them: a hit that
 * restored this week but not last week would send all three calls out again,
 * which is the whole cost the cache exists to avoid.
 */
export interface TopItemsEntry {
  rows: TopItemRow[];
  points: TopItemPricePoint[];
  lw: TopItemRow[];
  ly: TopItemRow[];
}

/** Which store and week the popup's live rows are for, and how each of its
 *  six reads stands, so a tab can draw once the reads it uses are in. */
export interface StoreRead {
  key: string | null;
  parts: Record<PopupPart, PopupReadStatus>;
}

/** One store's popup rows, as the six calls return them. */
export interface PopupStoreData {
  rawSubs: SubSale[];
  rawLWSubs: SubSale[];
  rawLYSubs: SubSale[];
  rawHourly: HourlySale[];
  rawLWHourly: HourlySale[];
  rawLYHourly: HourlySale[];
}

/** One day of the week's items, and whether they could be read. */
export interface WeekDayItems {
  date: string;
  items: RecapItem[];
  failed?: true;
}

/** One of the six. */
export type PopupPart = keyof PopupStoreData;

/** Where a 14-day read runs: one store, back from `end` (yyyy-mm-dd). */
export interface MovementScope {
  url: string;
  token: string;
  storeid: number;
  end: string;
}

/** One receiver's line of an item. */
export interface MovementReceiver {
  /** yyyy-mm-dd */
  date: string;
  vendor: string;
  qty: number;
  /** What one unit (or pound) of it cost. */
  cost: number;
}

/** The days and receivers behind an item's 14 days. */
export interface MovementDetail {
  /** The first of the days, as yyyy-mm-dd. */
  start: string;
  /** A figure a day, oldest first. */
  sold: number[];
  net: number[];
  /** Newest first. */
  receivers: MovementReceiver[];
}

/** What one item's 14 days came to. `movement` is null when it neither arrived
 *  nor sold; `weighed` says the figures are pounds. */
export interface ItemMovement {
  movement: StockMovement | null;
  weighed: boolean;
  detail?: MovementDetail;
}

/** An item's 14 days as a tab draws them: the dates, and how the read stands. */
export interface ItemMovementRead {
  status: PopupReadStatus;
  /** "Dec 4 – Dec 17" */
  dates: string;
  figures: MovementFigure[];
}

/** One line under a stat card's headline: what it is, its figure, and a quieter aside. */
export interface StatRow {
  label: string;
  value: string;
  sub?: string;
  /** The figure is still being read: a bar stands where it will go. */
  pending?: boolean;
}

/** One figure of the Unit Movement block, worded. */
export interface MovementFigure {
  label: string;
  value: string;
}
