// Utils
import { formatMeasure } from "../../utils";
import { ALL_TYPES, groupBySubject, usualOf } from "../../utils/lines";
import { rateOf } from "../../utils/rates";
import { gradeOf, measureOf, metricFor, pctChange, storeKeyOf, storeTotalsOf, USUAL_WEEKS } from "../../utils/signals";

// Interfaces
import type { ExceptionLine } from "../../../../../api/exceptionLines";
import type { CtaTone } from "../../../../../components-dev/interfaces";
import type { CashierDetails } from "../../../../../interfaces";
import type { LpMetric } from "../../../../../features/dev/devLossPreventionSlice";
import type { LineTotals, SalesTotals } from "../../interfaces";
import type { TypeCompareRow, TypeSide } from "../interfaces";

/** The type list's columns: type, here against its usual, the counterpart against its usual, the gap. */
export const TYPE_COMPARE_COLS = "minmax(0,1fr) 100px 110px 100px";

/** The strip holding what only one store had. */
export const ONLY_ONE_TONE: CtaTone = { border: "border-line_field", bg: "bg-fill_soft", hoverBg: "hover:bg-fill_muted", text: "text-content" };

/** One store's week or usual for one type, from the per-store, per-type reads. */
const typeTotalsOf = (details: CashierDetails[], storeKey: string, type: string): LineTotals | null =>
  storeTotalsOf(
    details.filter((d) => storeKeyOf(d) === storeKey),
    type,
  )[0]?.totals ?? null;

/** One store's side of a type. */
const sideOf = (
  week: CashierDetails[],
  usual: CashierDetails[],
  storeKey: string,
  type: string,
  metric: LpMetric,
  threshold: number,
  sales: { week: SalesTotals; usual: SalesTotals },
): TypeSide => {
  const totals = typeTotalsOf(week, storeKey, type);
  const before = typeTotalsOf(usual, storeKey, type);
  const was = before ? usualOf(before, USUAL_WEEKS) : null;
  const now = totals ? measureOf(totals, metric) : 0;
  const usualNow = was ? measureOf(was, metric) : null;
  const pct = usualNow === null ? null : pctChange(now, usualNow);
  return {
    totals,
    usual: was,
    now,
    usualNow,
    pct,
    grade: gradeOf(pct, threshold),
    rate: totals ? rateOf(totals, sales.week, metric) : null,
  };
};

/**
 * Every exception type either store had this week, the open store against the counterpart, each on its own
 * measure (No Sale on qty). The type the open store drifted furthest on, against the counterpart, first; the types
 * only one store had last.
 */
export const typeCompareRows = (
  week: CashierDetails[],
  usual: CashierDetails[],
  hereKey: string,
  theirsKey: string,
  typeFilter: string,
  metric: LpMetric,
  threshold: number,
  hereSales: { week: SalesTotals; usual: SalesTotals },
  theirsSales: { week: SalesTotals; usual: SalesTotals },
): TypeCompareRow[] => {
  const types = [
    ...new Set(
      week.filter((d) => storeKeyOf(d) === hereKey || storeKeyOf(d) === theirsKey).map((d) => d.sale_type),
    ),
  ].filter((t) => typeFilter === ALL_TYPES || t === typeFilter);
  return types
    .map((type) => {
      const m = metricFor(type, metric);
      const here = sideOf(week, usual, hereKey, type, m, threshold, hereSales);
      const theirs = sideOf(week, usual, theirsKey, type, m, threshold, theirsSales);
      const only = here.totals && !theirs.totals ? "here" : !here.totals && theirs.totals ? "theirs" : null;
      const gap = only || here.pct === null || theirs.pct === null ? null : here.pct - theirs.pct;
      return { type, metric: m, here, theirs, gap, only } as TypeCompareRow;
    })
    .filter((r) => r.here.totals || r.theirs.totals)
    .sort((a, b) => Number(!!a.only) - Number(!!b.only) || (b.gap ?? -Infinity) - (a.gap ?? -Infinity));
};

/** The pile bar's three counts: types up more here, up more at the counterpart, and had by only one store. */
export const typePiles = (rows: TypeCompareRow[]) => ({
  here: rows.filter((r) => (r.gap ?? 0) > 0).length,
  theirs: rows.filter((r) => (r.gap ?? 0) < 0).length,
  only: rows.filter((r) => r.only).length,
});

/** A type's two weeks under its name: "$4.2K vs $1.5K", here then the counterpart. */
export const weeksText = (here: TypeSide, theirs: TypeSide, metric: LpMetric): string =>
  `${here.totals ? formatMeasure(here.now, metric) : "none"} vs ${theirs.totals ? formatMeasure(theirs.now, metric) : "none"}`;

/** Who rang most of a type at a store, by its dollars, and their share: "SCO Lane 2, 71%". */
export const topCashierOf = (lines: ExceptionLine[], type: string): string => {
  const rows = lines.filter((l) => l.sale_type === type);
  const top = groupBySubject(rows, "cashier")[0];
  const total = rows.reduce((s, l) => s + Math.abs(l.total_sales ?? 0), 0);
  if (!top || total === 0) return "—";
  return `${top.label}, ${Math.round((top.totals.amount / total) * 100)}%`;
};
