// Interfaces
import type { GridRow } from "../interfaces";

/** The receipts grid's columns, with a cashier column or without. */
export const GRID_COLS = {
  withCashier: "grid-cols-[92px_44px_110px_minmax(0,1fr)_150px_80px]",
  plain: "grid-cols-[92px_44px_minmax(0,1fr)_150px_80px]",
} as const;

/** The grid filters' choices: its cashiers, lanes, hours, items and what came around the receipts. */
export const gridOptions = (rows: GridRow[]) => {
  const cashiers = new Map<string, string>();
  rows.forEach((r) => cashiers.set(r.cashier, r.cashierName));
  return {
    cashiers: [...cashiers.entries()].map(([value, label]) => ({ value, label })).sort((a, b) => a.label.localeCompare(b.label)),
    lanes: [...new Set(rows.map((r) => r.lane))].sort((a, b) => Number(a) - Number(b) || a.localeCompare(b)),
    hours: [...new Set(rows.map((r) => r.hour).filter((h): h is number => h !== null))].sort((a, b) => a - b),
    items: [...new Set(rows.map((r) => r.item))].sort(),
    around: [...new Set(rows.map((r) => r.around?.t).filter((t): t is string => !!t))].sort(),
  };
};
