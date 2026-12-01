// Utils
import { formatBigNumber, formatCurrencyCompact } from "../../../../../utils";
import { measureOf } from "../../utils/signals";

// Interfaces
import type { LpMetric } from "../../../../../features/dev/devLossPreventionSlice";
import type { SevFilter } from "../../../../../utils/severity";
import type { Signal } from "../../interfaces";
import type { LedgerSortCol } from "../interfaces";

/** The width of the This wk column, header and cells. */
export const TY_COL_W = 64;

/** The width of the Trans column, header and cells. */
export const TRANS_COL_W = 44;

/** The header switch's choices: dollars or how many. */
export const METRIC_LABEL: Record<LpMetric, string> = { amount: "dollars", count: "count" };

/** A figure in the picked metric: compact dollars, or a count. */
export const formatMeasure = (n: number, metric: LpMetric): string =>
  metric === "amount" ? formatCurrencyCompact(n) : formatBigNumber(n, 0);

/** The value a column sorts on. */
export const sortValueOf = (row: Signal, col: LedgerSortCol, metric: LpMetric): number | null =>
  col === "ty" ? measureOf(row.totals, metric) : col === "pct" ? row.pct : row.totals.trans;

/** The rows the chips and the store filter leave on screen. */
export const visibleStores = (rows: Signal[], sev: SevFilter, filter: string): Signal[] => {
  const q = filter.trim().toLowerCase();
  return rows.filter((r) => (sev === "all" || r.grade === sev) && (!q || r.label.toLowerCase().includes(q)));
};
