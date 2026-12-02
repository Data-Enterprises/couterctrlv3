// Utils
import { formatMeasure, signedMeasure } from "../../utils";
import { dayBars } from "../../utils/days";
import { ALL_TYPES, groupBySubject, usualOf } from "../../utils/lines";
import { rateOf } from "../../utils/rates";
import { gradeOf, measureOf, metricFor, pctChange, storeKeyOf, storeTotalsOf, USUAL_WEEKS } from "../../utils/signals";

// Interfaces
import type { ExceptionLine } from "../../../../../api/exceptionLines";
import type { CtaTone } from "../../../../../components-dev/interfaces";
import type { CashierDetails } from "../../../../../interfaces";
import type { LpMetric } from "../../../../../features/dev/devLossPreventionSlice";
import type { BarRow, LineTotals, SalesTotals } from "../../interfaces";
import type { TopCashier, TypeCompareRow, TypeSide } from "../interfaces";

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
    usualRate: was ? rateOf(was, sales.usual, metric) : null,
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

/** What a side's week is worth against its usual, compact for a list line: "+$2.9K over usual"; null with no usual. */
export const overUsualText = (side: TypeSide, metric: LpMetric): { text: string; over: boolean } | null => {
  if (!side.totals || side.usualNow === null) return null;
  const diff = side.now - side.usualNow;
  return diff >= 0
    ? { text: `${signedMeasure(diff, metric)} over usual`, over: true }
    : { text: `${formatMeasure(-diff, metric)} under usual`, over: false };
};

/** The picked type's days at one store, from its lines: each day against the same weekday in the two weeks before. */
export const typeDays = (week: ExceptionLine[], usual: ExceptionLine[], type: string, lpStart: string, metric: LpMetric): BarRow[] =>
  dayBars(
    week.filter((l) => l.sale_type === type),
    usual.filter((l) => l.sale_type === type),
    lpStart,
    metric,
  );

/** Who rang most of a type at a store, by its dollars, and their share; null when nobody did. */
export const topCashierOf = (lines: ExceptionLine[], type: string): TopCashier | null => {
  const rows = lines.filter((l) => l.sale_type === type);
  const top = groupBySubject(rows, "cashier")[0];
  const total = rows.reduce((s, l) => s + Math.abs(l.total_sales ?? 0), 0);
  if (!top || total === 0) return null;
  return { label: top.label, share: top.totals.amount / total };
};

/** The narrowest a side of a split bar draws, so its figure still fits; 15% to 85%. */
export const SPLIT_MIN = 0.15;

/**
 * The open store's part of a split bar: its share of the pair, even (half) when neither has any.
 * Kept between SPLIT_MIN and 1 − SPLIT_MIN so both figures stay readable.
 */
export const splitShare = (here: number | null, theirs: number | null): number => {
  const h = Math.max(0, here ?? 0);
  const t = Math.max(0, theirs ?? 0);
  const share = h + t > 0 ? h / (h + t) : 0.5;
  return Math.min(1 - SPLIT_MIN, Math.max(SPLIT_MIN, share));
};

/**
 * The type's finding as the strip's bullets: how far it rose here, how far at the counterpart, and how its rate
 * compares. ["Voided is up 234% here.", "Up 16% at IGA 15.", "Runs at 3.1× IGA 15's share of sales."]
 */
export const typeFindings = (row: TypeCompareRow, theirsName: string): string[] => {
  const move = (pct: number) => `${pct >= 0 ? "up" : "down"} ${Math.round(Math.abs(pct))}%`;
  const here = row.here.pct === null ? `${row.type} has no usual week here.` : `${row.type} is ${move(row.here.pct)} here.`;
  const theirs = !row.theirs.totals
    ? `None at ${theirsName} this week.`
    : row.theirs.pct === null
      ? `No usual week at ${theirsName}.`
      : `${move(row.theirs.pct).replace(/^./, (c) => c.toUpperCase())} at ${theirsName}.`;
  const measure = row.metric === "amount" ? "share of sales" : "rate per 1,000 sold";
  const rate = row.here.rate && row.theirs.rate ? [`Runs at ${(row.here.rate / row.theirs.rate).toFixed(1)}× ${theirsName}'s ${measure}.`] : [];
  return [here, theirs, ...rate];
};
