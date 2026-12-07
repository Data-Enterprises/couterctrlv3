// Interfaces
import type { ExceptionLine } from "../../../../api/exceptionLines";
import type { LpMetric } from "../../../../features/dev/devLossPreventionSlice";
import type { Severity } from "../../../../utils/severity";

export type CashierSeverity = "critical" | "watch" | "ok" | "ungraded";

export interface CashierMetric {
  value: number;
  avg: number;
  /** (value - avg) / avg * 100 — display only, not used for pass/fail */
  pct: number;
  /** true when value ≤ baseline (below = good for LP exceptions) */
  isPass: boolean;
}

export interface CashierGrade {
  cashier_number: number;
  cashier_name: string;
  store_number: string;
  trans: CashierMetric;
  qty: CashierMetric;
  sales: CashierMetric;
  avgTicket: CashierMetric;
  passes: number;
  severity: CashierSeverity;
  /** false when cashier had no activity in the baseline period — grade is unreliable */
  hasBaseline: boolean;
}

export interface PeerAverages {
  trans: number;
  qty: number;
  sales: number;
  avgTicket: number;
}

/** Sortable columns. Total $ / Avg $ only render when the sale type carries
 *  an amount, but naming them here costs nothing and keeps the union whole. */
export type LpSortCol = "trans" | "qty" | "amount" | "avg";

/** A set of exception lines added up: transactions, lines, quantity, dollars and the average transaction. */
export interface LineTotals {
  trans: number;
  lineCount: number;
  qty: number;
  amount: number;
  avgTicket: number;
}

/** One group of exception lines (a cashier, lane, hour, day, type or item) with its totals. */
export interface LineGroup {
  key: string;
  label: string;
  totals: LineTotals;
  rows: ExceptionLine[];
}

/** Anything with a key, a label and totals: a line group, or a store from the store totals. */
export interface TotalsRow {
  key: string;
  label: string;
  totals: LineTotals;
}

/** A grade against the usual week, or ungraded when there is no usual week to compare with. */
export type Grade = Severity | "ungraded";

/** One row of a graded list: this week, its usual week, the change in percent and the grade. */
export interface Signal extends TotalsRow {
  usual: LineTotals | null;
  pct: number | null;
  grade: Grade;
}

/** One "Where it breaks down" tile: its name, what it found and whether it flags. */
export interface BreakdownTile {
  id: "often" | "bigger" | "place" | "cashier";
  label: string;
  value: string;
  fails: boolean;
}

/** A receipt to open in the receipt rail: its id, its day and the sale number a person reads. */
export interface ReceiptRef {
  saleId: string;
  saleDate: string;
  number: string;
}

/** Why a transaction is flagged in the Transactions list. */
export type TxFlag = "big" | "offHours" | "sameItem";

/** Which way a store's share of the group's exceptions moved. */
export type ShareBand = "larger" | "steady" | "smaller";

/** A store's share of the group's exceptions this week against the share it usually takes. */
export interface ShareRow {
  key: string;
  label: string;
  /** Percent of the group's exceptions this week. */
  share: number;
  /** Percent it usually takes. */
  usualShare: number;
  /** Points between the two. */
  change: number;
  /** What the change is in dollars at this week's group total. */
  worth: number;
  band: ShareBand;
}

/** One cell of a KPI strip: its label, the usual beneath it, this week's value and its change. */
export interface KpiCell {
  label: string;
  value: string;
  /** The usual week's figure, shown after "vs"; null with no usual week. */
  usual: string | null;
  tag: string;
  grade: Grade;
}

/** One hour's bar on the hourly card: this week's figure and its usual. */
export interface HourBar {
  hour: number;
  label: string;
  now: number;
  usual: number;
  /** This week's transactions and units in the hour, for its tooltip. */
  trans: number;
  qty: number;
}

/** A store's sales over some days: net dollars and units sold. */
export interface SalesTotals {
  net: number;
  qty: number;
}

/** One bar: a key and label, this week's figure and its usual. */
export interface BarRow {
  key: string;
  label: string;
  now: number;
  usual: number;
  /** Set when this row is measured apart from the rest: No Sale on the Types slide is in qty. */
  unit?: LpMetric;
}

/** One table of an export: its column names and its rows. */
export interface CsvTable {
  head: string[];
  rows: (string | number)[][];
}

/** What a custom export can group by. */
export type CustomDim = "cashier" | "lane" | "type" | "day" | "hour" | "item";

/** The figures a custom export can show for each group. */
export type CustomFigure = "trans" | "qty" | "amount" | "avgTicket" | "biggest";

/** A custom export's table: its columns and its rows by column key. */
export interface CustomTable {
  columns: { key: string; label: string }[];
  rows: Record<string, string>[];
}

/** One exception transaction in the list: who, where and when, its type, quantity and amount, and its flag. */
export interface TxRow {
  saleId: string;
  /** The sale number a person reads. */
  number: string;
  saleDate: string;
  when: string;
  laneKey: string;
  lane: string;
  cashierKey: string;
  cashier: string;
  type: string;
  /** Units on its exception lines. */
  qty: number;
  /** Dollars on its exception lines. */
  total: number;
  flag: TxFlag | null;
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
