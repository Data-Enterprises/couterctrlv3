// Interfaces
import type { TopItemPricePoint, TopItemRow } from "../../../../../api/topItems";
import type { DayDot, HourlySale, SubSale } from "../../../../../interfaces";
import type { DayMatchedTotals, LyWindow } from "../../utils/ledgerUtils";

export type PopupTab =
  "subdept" | "hourly" | "comparison" | "topitems" | "dailyrecap";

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
  /** The export's date line, with the year. */
  staticTwDate: string;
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

/** Which store and week the popup's live rows are for, and whether they are in. */
export interface StoreRead {
  key: string | null;
  status: "loading" | "ready" | "error";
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
