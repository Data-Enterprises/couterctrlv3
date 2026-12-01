// Interfaces
import type { ExceptionLine } from "../../../../api/exceptionLines";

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

/** Who or what a list in the store panel is about. */
export type Subject = "cashier" | "lane" | "hour";

/** What a figure measures: exception dollars, or how many exceptions. */
export type LpMetric = "amount" | "count";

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
