// Utils
import { isGroupSearch } from "../../../../features/searchSlice";
import { formatBigNumber, formatCurrency2, formatCurrencyCompact } from "../../../../utils";
import { gradeOf, pctChange } from "./signals";

// Interfaces
import type {
  TransactionListItem,
  TransactionOverview,
} from "../../../../interfaces";
import type { Severity } from "../../../../utils/severity";
import type { Grade, KpiCell } from "../interfaces";
import type { LpMetric, LpSearchScope } from "../../../../features/dev/devLossPreventionSlice";

export const chunkSales = (data: TransactionListItem[]) => {
  const chunked: TransactionListItem[][] = [];
  let result: TransactionListItem[] = [];
  data.forEach((item, i) => {
    // if starting a new chunk or every item shares the same sale_id
    if (
      result.length === 0 ||
      result.every((res) => res.sale_id === item.sale_id)
    ) {
      result.push(item);

      // if at the end, then push the final chunk otherwise, it gets left out
      if (i === data.length - 1) {
        chunked.push(result);
      }
    } else {
      // if this new sale_id is different, push the current chunk and start a new one
      chunked.push(result);
      result = [];
      result.push(item);
    }
  });
  return chunked;
};

/** A yyyy-mm-dd day moved by a number of days. */
export const shiftDays = (iso: string, delta: number) => {
  const [y, m, d] = iso.split("-").map(Number);
  const dt = new Date(y, m - 1, d + delta);
  return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, "0")}-${String(dt.getDate()).padStart(2, "0")}`;
};

/** The transactions of one yyyy-mm-dd day. */
export const dayOf = (rows: TransactionOverview[], iso: string) =>
  rows.filter((r) => r.sale_date.split("T")[0] === iso);

// Signed, deliberately — the cards must read the same way as the KPI strip
// above them. Refunded is negative there, so it is negative here too.
//
// This used to abs() each row before summing, which did two things wrong: it
// dropped the sign the KPI strip keeps, and inside Voided it turned
// coupon-reversal baskets (whose every line is negative) into additions,
// putting the strip over the header by exactly twice the coupon total.
//
// The delta below is unaffected: when the day and its baseline share a sign,
// (c - r) / r is identical either way.
export const totals = (rows: TransactionOverview[]) => ({
  count: rows.length,
  amount: rows.reduce((s, r) => s + r.total_sales, 0),
});

/** Worst-first order of the severities. */
export const SEV_RANK: Record<Severity, number> = {
  critical: 0,
  watch: 1,
  healthy: 2,
};

/**
 * The fetch parameters for a searched scope: its store or group, and the week
 * ending on its date with the two weeks before it as the baseline.
 */
export const lpParams = (scope: LpSearchScope) => {
  const [sm, sd, sy] = scope.singleDate.split("/").map(Number);
  const pad = (d: Date) =>
    `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const group = isGroupSearch(scope.type);
  return {
    useGroups: group ? 1 : 0,
    singleStore: scope.type === "Store" ? 1 : 0,
    searchValue: group ? scope.lastGroup : scope.lastStore,
    lpStart: pad(new Date(sy, sm - 1, sd - 6)),
    lpEnd: pad(new Date(sy, sm - 1, sd)),
    lpBaseStart: pad(new Date(sy, sm - 1, sd - 20)),
    lpBaseEnd: pad(new Date(sy, sm - 1, sd - 7)),
  };
};

/** A grade's dot; grey for the ungraded. */
export const GRADE_DOT: Record<Grade, string> = {
  critical: "bg-red-500",
  watch: "bg-amber-400",
  healthy: "bg-emerald-500",
  ungraded: "bg-ungraded",
};

/** A By day or By hour column's fill by its grade: red over the threshold, amber for any rise, pale navy otherwise. */
export const COLUMN_FILL: Record<Grade, string> = {
  critical: "bg-red-500",
  watch: "bg-amber-400",
  healthy: "bg-brand_navy/30",
  ungraded: "bg-brand_navy/30",
};

/** A grade's change pill. */
export const GRADE_PILL: Record<Grade, string> = {
  critical: "bg-severity_critical_bg text-severity_critical_text",
  watch: "bg-severity_watch_bg text-severity_watch_text",
  healthy: "bg-severity_healthy_bg text-severity_healthy_text",
  ungraded: "bg-fill_muted text-content",
};

/** A figure in full whole units, for a card's big number: "$4,201" or "86". */
export const formatWhole = (n: number, metric: LpMetric): string =>
  metric === "qty" ? formatBigNumber(n, 0) : `$${Math.round(n).toLocaleString("en-US")}`;

/** A difference in full whole units with its sign: "+$2,909", "−$120", "+22". */
export const signedWhole = (n: number, metric: LpMetric): string =>
  `${n > 0 ? "+" : n < 0 ? "−" : ""}${formatWhole(Math.abs(n), metric)}`;

/** What a week is worth against its usual, as words: "+$2,909 over" or "$120 under". */
export const overUnder = (now: number, usual: number, metric: LpMetric): string =>
  now >= usual ? `${signedWhole(now - usual, metric)} over` : `${formatWhole(usual - now, metric)} under`;

/** A figure in the picked metric: whole dollars under $1,000 and compact above ("$394", "$1.2K"), or a count. */
export const formatMeasure = (n: number, metric: LpMetric): string => {
  if (metric === "qty") return formatBigNumber(n, 0);
  return Math.abs(n) < 1000 ? `$${Math.round(n).toLocaleString("en-US")}` : formatCurrencyCompact(n);
};

/** A signed figure in the picked metric: "+$812", "−3". */
export const signedMeasure = (n: number, metric: LpMetric): string =>
  `${n > 0 ? "+" : n < 0 ? "−" : ""}${formatMeasure(Math.abs(n), metric)}`;

/** A KPI figure in full: dollars to the cent, or a whole count. */
export const kpiMeasure = (n: number, metric: LpMetric): string =>
  metric === "qty" ? formatBigNumber(n, 0) : formatCurrency2(n);

/** A size with commas past a thousand, to the given places: a usual of $1.75 puts a real week at "51,924.07". */
const withCommas = (n: number, places: number): string => formatBigNumber(Number(Math.abs(n).toFixed(places)), places);

/** A change against the usual for a list or a card: "+208.99%", "+51,924.07%", "-34.41%". */
export const formatChange = (pct: number): string => `${pct < 0 ? "-" : "+"}${withCommas(pct, 2)}%`;

/** A KPI change with its direction as an arrow: "▲ 123.53%", "▲ 51,924.07%", "▼ 4.1 pts". */
export const arrowTag = (change: number, unit: "%" | " pts", places: number): string =>
  `${change > 0 ? "▲ " : change < 0 ? "▼ " : ""}${withCommas(change, places)}${unit}`;

/** One KPI cell: a value against its usual, graded on the threshold. */
export const kpiCell = (label: string, now: number, usual: number | null, show: (n: number) => string, threshold: number): KpiCell => {
  const pct = usual === null ? null : pctChange(now, usual);
  return {
    label,
    value: show(now),
    usual: usual === null ? null : show(usual),
    tag: pct === null ? "—" : arrowTag(pct, "%", 2),
    grade: gradeOf(pct, threshold),
  };
};

/** True for a self-checkout station's login ("SCO 1"): a lane, not a person, so it gets no cashier investigation. */
export const isSelfCheckout = (cashierName: string): boolean => /^\s*SCO\b/i.test(cashierName);

/** How long a rail takes to slide in or out, as the help panel and Sales' rails do. */
export const RAIL_SLIDE_MS = 200;
