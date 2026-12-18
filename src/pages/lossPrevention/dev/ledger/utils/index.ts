// Utils
import { measureOf } from "../../utils/signals";
import { PERF_LIST_COLS } from "../../../../../components-dev/skeleton/utils";

// Interfaces
import type { LpMetric } from "../../../../../features/dev/devLossPreventionSlice";
import type { SevFilter } from "../../../../../utils/severity";
import type { Signal } from "../../interfaces";
import type { LedgerSortCol } from "../interfaces";

/** The width of the This wk column, header and cells. */
export const TY_COL_W = 64;

/** The ledger's skeleton columns: This wk and vs Usual, a Performance list's first two. */
export const LEDGER_SKELETON_COLS = PERF_LIST_COLS.slice(0, 2);

/** The header switch's choices, in order: exception dollars or units. */
export const METRIC_CHOICES: LpMetric[] = ["amount", "qty"];

/** Each choice's name on the switch. */
export const METRIC_LABEL: Record<LpMetric, string> = { amount: "Amount", qty: "Qty" };

/** The value a column sorts on. */
export const sortValueOf = (row: Signal, col: LedgerSortCol, metric: LpMetric): number | null =>
  col === "ty" ? measureOf(row.totals, metric) : row.pct;

/** The rows the chips and the store filter leave on screen. */
export const visibleStores = (rows: Signal[], sev: SevFilter, filter: string): Signal[] => {
  const q = filter.trim().toLowerCase();
  return rows.filter((r) => (sev === "all" || r.grade === sev) && (!q || r.label.toLowerCase().includes(q)));
};
