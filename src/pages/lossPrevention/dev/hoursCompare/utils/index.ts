// Utils
import { hourOfLine } from "../../../../../utils/exceptionLines";
import { COLUMN_FILL } from "../../utils";
import { shortHour } from "../../utils/hours";
import { totalsOf } from "../../utils/lines";
import { gradeOf, measureOf, pctChange, USUAL_WEEKS } from "../../utils/signals";

// Interfaces
import type { ExceptionLine } from "../../../../../api/exceptionLines";
import type { GroupedBarGroup } from "../../../../../components-dev/compare/interfaces";
import type { HourBreakdown, HourCompareRow } from "../../../../../components-dev/compare/hours/interfaces";
import type { LpMetric } from "../../../../../features/dev/devLossPreventionSlice";
import type { HourMode, HourPair, HourSide } from "../interfaces";

/** The chart's switch: Totals or Share, as Sales' Hourly compare has Money or Mix. */
export const HOUR_MODES: { mode: HourMode; label: string }[] = [
  { mode: "totals", label: "Totals" },
  { mode: "share", label: "Share" },
];

/** One store's side of one hour. */
const sideOf = (week: ExceptionLine[], usual: ExceptionLine[], hour: number, metric: LpMetric, threshold: number): HourSide => {
  const inHour = (rows: ExceptionLine[]) => totalsOf(rows.filter((l) => hourOfLine(l) === hour));
  const weekTotal = measureOf(totalsOf(week), metric);
  const usualTotal = measureOf(totalsOf(usual), metric);
  const nowTotals = inHour(week);
  const now = measureOf(nowTotals, metric);
  const was = usual.length ? measureOf(inHour(usual), metric) / USUAL_WEEKS : null;
  const pct = was === null ? null : pctChange(now, was);
  return {
    now,
    usual: was,
    pct,
    grade: gradeOf(pct, threshold),
    trans: nowTotals.trans,
    share: weekTotal > 0 ? (now / weekTotal) * 100 : 0,
    usualShare: was === null || usualTotal <= 0 ? null : ((was * USUAL_WEEKS) / usualTotal) * 100,
  };
};

/** Every hour either store traded exceptions in, the open store against the counterpart, each graded on its own usual. */
export const hourPairs = (
  here: { week: ExceptionLine[]; usual: ExceptionLine[] },
  theirs: { week: ExceptionLine[]; usual: ExceptionLine[] },
  metric: LpMetric,
  threshold: number,
): HourPair[] => {
  const hours = [...here.week, ...here.usual, ...theirs.week, ...theirs.usual]
    .map(hourOfLine)
    .filter((h): h is number => h !== null);
  if (!hours.length) return [];
  const out: HourPair[] = [];
  for (let h = Math.min(...hours); h <= Math.max(...hours); h++) {
    out.push({
      hour: h,
      label: shortHour(h),
      here: sideOf(here.week, here.usual, h, metric, threshold),
      theirs: sideOf(theirs.week, theirs.usual, h, metric, threshold),
    });
  }
  return out;
};

/** The hours as the shared chart's groups: totals or shares, each bar coloured by its own store's grade. */
export const hourGroups = (pairs: HourPair[], mode: HourMode): GroupedBarGroup[] =>
  pairs.map((p) => {
    const bar = (s: HourSide) => ({
      value: mode === "share" ? s.share : s.now,
      usual: mode === "share" ? s.usualShare : s.usual,
      tone: COLUMN_FILL[s.grade],
    });
    return { key: String(p.hour), label: p.label, mine: bar(p.here), theirs: bar(p.theirs) };
  });

/** The hour the open store most outran the counterpart, where the readout opens. */
export const widestGapHour = (pairs: HourPair[]): HourPair | null =>
  [...pairs].sort((a, b) => b.here.now - b.theirs.now - (a.here.now - a.theirs.now))[0] ?? null;

/** The hour pairs as the shared Hours compare's rows: each store's exceptions, usual and transactions. */
export const hourCompareRows = (pairs: HourPair[]): HourCompareRow[] =>
  pairs.map((p) => ({
    hour: p.hour,
    label: p.label,
    mine: p.here.now,
    theirs: p.theirs.now,
    mineUsual: p.here.usual,
    theirsUsual: p.theirs.usual,
    mineTrans: p.here.trans,
    theirsTrans: p.theirs.trans,
  }));

/** The picked hour by exception type, the four biggest across both stores. */
export const hourTypeBreakdown = (here: ExceptionLine[], theirs: ExceptionLine[], hour: number, metric: LpMetric): HourBreakdown => {
  const inHour = (rows: ExceptionLine[]) => rows.filter((l) => hourOfLine(l) === hour);
  const mine = inHour(here);
  const their = inHour(theirs);
  const types = [...new Set([...mine, ...their].map((l) => l.sale_type))];
  const of = (rows: ExceptionLine[], type: string) => measureOf(totalsOf(rows.filter((l) => l.sale_type === type)), metric);
  const lines = types
    .map((type) => ({ name: type, mine: of(mine, type), theirs: of(their, type) }))
    .filter((l) => l.mine > 0 || l.theirs > 0)
    .sort((a, b) => b.mine + b.theirs - (a.mine + a.theirs))
    .slice(0, 4);
  return { title: "By type", lines };
};
