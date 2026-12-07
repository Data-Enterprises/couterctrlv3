// Interfaces
import type { GradeBasis } from "../utils/ledgerUtils";
import type { Severity } from "../../../../utils/severity";
import type { DayDot } from "../../../../interfaces";
import type { ReactNode } from "react";

/** One store's row in the Sales ledger: its identity, figures and grades. */
export type LedgerRowData = {
  storeid: number;
  store_name: string;
  store_number: string;
  /** Every store_number this storeid returned. Length > 1 means co-located
   * stores sharing one id — the name resolves by storeid and is identical for
   * both, so the number is what tells them apart. Feeds
   * applyStoreNumberToName, which needs the full set to know which digits in
   * the name are the store number. */
  storeNumbersForId: string[];
  twTotal: number;
  lwTotal: number;
  lyTotal: number;
  twQty: number;
  lwQty: number;
  lyQty: number;
  /** The TW side of each comparison — only the days that found a match.
   *  `twTotal` above is the whole week and is NOT the base of vsLWPct or
   *  vsLYPct; a rollup that adds these instead stays weighted by store size
   *  without ever dividing a seven-day figure by a three-day one. */
  twTotalForLW: number;
  twQtyForLW: number;
  twTotalForLY: number;
  twQtyForLY: number;
  /** Coverage, so a percentage over three of seven days can be presented as
   *  the weaker claim it is. */
  dayCount: number;
  lwDayCount: number;
  lyDayCount: number;
  vsLWPct: number;
  vsLYPct: number;
  vsLYDollar: number;
  hasLW: boolean;
  hasLY: boolean;
  /** The comparison that decided `severity` — last year only when it covers
   *  the whole week, else last week, else neither. */
  gradedOn: GradeBasis;
  /** Null when neither comparison covers the whole week: not graded, and not
   *  counted under Critical, Watch or OK. */
  severity: Severity | null;
  days: DayDot[];
};

/** What the three figures need from a row: a sub department or an hour. */
export interface PeriodRow {
  tw: number;
  lw: number;
  ly: number;
  qty: number;
  lwQty: number;
  lyQty: number;
  hasLW: boolean;
  hasLY: boolean;
  vsLWPct: number;
  vsLYPct: number;
}

export interface Slide {
  label: string;
  /** Printed in the tab. A zero is worth saying — an empty deliveries list
   *  is the finding, not a missing section. */
  count?: number;
  body: ReactNode;
}

export type Top10Item = {
  productCode: string;
  upc: string;
  desc: string;
  tyNet: number;
  tyQty: number;
  tyWeight: number;
  lwNet: number | null;
  lwQty: number | null;
  lwWeight: number | null;
  lyNet: number | null;
  lyQty: number | null;
  lyWeight: number | null;
  /** This year over only the days that matched each comparison — see
   *  itemGrading's Top10Item. Absent on rows with no TY. */
  tyNetForLW?: number;
  tyQtyForLW?: number;
  tyNetForLY?: number;
  tyQtyForLY?: number;
  // Present and false only on synthetic rows built for items that sold in
  // LW/LY but not at all this week — lets the item row show "—" for TY
  // instead of a misleading $0. Absent (undefined) means a normal,
  // TY-anchored row — every existing consumer already treats that as active.
  hasTY?: boolean;
};

/** `sev` is null when the item isn't graded — neither comparison covers the week. */
export type ExportSubDeptItem = Top10Item & { sev: "critical" | "watch" | "healthy" | null };

/**
 * The sub-department investigation the page is holding open.
 *
 * It takes over the whole page rather than a panel, so it lives beside
 * `selection` rather than inside it: closing the investigation has to put the
 * reader back on the store and department they came from, and that is only
 * possible if the two survive each other. Desktop only.
 */
export interface InvestigationTarget {
  storeid: number;
  storeNumber: string;
  storeName: string;
  compareStoreid: number;
  compareStoreNumber: string;
  compareStoreName: string;
  /** The department's number at the OPEN store. */
  subDept: number;
  /**
   * And at the counterpart, which is a different number.
   *
   * Brooks Chapel Hill's 10 is Tobacco; Tupelo's 10 is Deli/Bakery. Carrying
   * one number for both asked each store about a different department.
   */
  compareSubDept: number;
  subDeptName: string;
  /**
   * Which pile the department-level shape points at, carried through from
   * the report so the investigation can mark it.
   *
   * A suggestion, never a filter: a department can be entirely volume and
   * have no item flagged never-ordered, and that disagreement is a finding
   * rather than an empty grid.
   */
  focus?: "ringing" | "orders" | "price" | "mix" | "unknown";
}

/** How one of the open store's this-week reads stands. */
export type PopupReadStatus = "loading" | "ready" | "error";

/** Which store location the live `rawSubs` and `rawHourly` belong to, and how
 *  each read stands, so Summary can draw each card as its own read lands. */
export interface PopupTwReads {
  key: string | null;
  subs: PopupReadStatus;
  hourly: PopupReadStatus;
}
