// Utils
import { formatBigNumber } from "../../../../../utils";
import { kpiMeasure } from "../../utils";
import { ALL_TYPES, usualOf } from "../../utils/lines";
import { rateOf } from "../../utils/rates";
import { gradeOf, measureOf, metricFor, pctChange, QTY_TYPES, storeKeyOf, storeTotalsOf, USUAL_WEEKS } from "../../utils/signals";

// Interfaces
import type { CompareGate } from "../../../../../components-dev/compare/interfaces";
import type { CashierDetails } from "../../../../../interfaces";
import type { LpMetric } from "../../../../../features/dev/devLossPreventionSlice";
import type { Grade, LineTotals, SalesTotals } from "../../interfaces";
import type { TypeCompareRow, TypeSide } from "../interfaces";

/** The type list's columns, as Sales' Sub dept list: grade dot, type, exception gap, trans. */
export const TYPE_LIST_COLS = "10px minmax(0,1fr) 92px 64px";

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
 * measure (No Sale on qty). Most ahead of the counterpart first, the types on another measure after them, and the
 * types only one store had last.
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
      const gap = only ? null : here.now - theirs.now;
      const transGap = only ? null : (here.totals?.trans ?? 0) - (theirs.totals?.trans ?? 0);
      return { type, metric: m, here, theirs, gap, transGap, only } as TypeCompareRow;
    })
    .filter((r) => r.here.totals || r.theirs.totals)
    .sort(
      (a, b) =>
        Number(!!a.only) - Number(!!b.only) ||
        Number(a.metric !== metric) - Number(b.metric !== metric) ||
        (b.gap ?? -Infinity) - (a.gap ?? -Infinity),
    );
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

/** A figure with its sign, in full: "+$2,692.00", "−$40.00", "+10". */
export const signedKpi = (n: number, metric: LpMetric): string =>
  `${n > 0 ? "+" : n < 0 ? "−" : ""}${kpiMeasure(Math.abs(n), metric)}`;

/** A type's gap in the list: dollars to the cent, or rings for a type counted by its rings ("+10 rings"). */
export const gapText = (row: TypeCompareRow): string =>
  row.gap === null ? "—" : `${signedKpi(row.gap, row.metric)}${QTY_TYPES.has(row.type) ? " rings" : ""}`;

/**
 * The comparison's head, on the page's own measure (No Sale left out of the dollars): the net difference, the
 * piles ahead and behind on the types both stores ring, and what only one store rang.
 */
export const typeHead = (rows: TypeCompareRow[], metric: LpMetric) => {
  const same = rows.filter((r) => r.metric === metric);
  const sum = (list: TypeCompareRow[], f: (r: TypeCompareRow) => number) => list.reduce((t, r) => t + f(r), 0);
  return {
    net: sum(same, (r) => r.here.now - r.theirs.now),
    ahead: sum(same, (r) => Math.max(0, r.gap ?? 0)),
    behind: sum(same, (r) => Math.max(0, -(r.gap ?? 0))),
    onlyHereWorth: sum(same.filter((r) => r.only === "here"), (r) => r.here.now),
    onlyTheirsWorth: sum(same.filter((r) => r.only === "theirs"), (r) => r.theirs.now),
  };
};

/** A change in whole percent with its sign: "+234%", "−5%". */
const pctText = (pct: number): string => `${pct >= 0 ? "+" : "−"}${formatBigNumber(Math.abs(Math.round(pct)), 0)}%`;

/** The line under a type's name: "Up 234% on its usual · 015 up 16%", or that only one store rang it. */
export const typeLineSays = (row: TypeCompareRow, theirsShort: string): string => {
  if (row.only === "here") return "Only here · not compared";
  if (row.only === "theirs") return `Only at ${theirsShort} · not compared`;
  const move = (pct: number | null) =>
    pct === null ? "no usual" : `${pct >= 0 ? "up" : "down"} ${formatBigNumber(Math.abs(Math.round(pct)), 0)}%`;
  const here = row.here.pct === null ? "No usual here" : `${move(row.here.pct).replace(/^./, (c) => c.toUpperCase())} on its usual`;
  return `${here} · ${theirsShort} ${move(row.theirs.pct)}`;
};

/** A side's exceptions per transaction; null with no transactions. */
const perTrans = (side: TypeSide): number | null => (side.totals && side.totals.trans > 0 ? side.now / side.totals.trans : null);

/**
 * The three checks that make the case for investigating the type, each failed where this store is worse: the gap,
 * the drift on each store's usual, and how much each transaction carries.
 */
export const typeGates = (row: TypeCompareRow, theirsShort: string): CompareGate[] => {
  const diff = row.here.now - row.theirs.now;
  const herePct = row.here.pct;
  const theirsPct = row.theirs.pct;
  const herePer = perTrans(row.here);
  const theirsPer = perTrans(row.theirs);
  const per = (n: number) => (row.metric === "qty" ? n.toFixed(1) : kpiMeasure(n, "amount"));
  return [
    { label: "Exception gap", value: signedKpi(diff, row.metric), state: diff > 0 ? "fail" : "pass" },
    herePct === null || theirsPct === null
      ? { label: "Against usual", value: "No usual week", state: "skipped" }
      : {
          label: "Against usual",
          value: `${pctText(herePct)} vs ${pctText(theirsPct)} at ${theirsShort}`,
          state: herePct > theirsPct ? "fail" : "pass",
        },
    herePer === null || theirsPer === null
      ? { label: "Per transaction", value: "Rung at one store", state: "skipped" }
      : { label: "Per transaction", value: `${per(herePer)} vs ${per(theirsPer)}`, state: herePer > theirsPer ? "fail" : "pass" },
  ];
};

/**
 * A type's tone against the counterpart, for its dot and its strip, as Sales' compare list: healthy where this store
 * rings no more than the counterpart, its own grade (at least watch) where it rings more, ungraded for a one-store type.
 */
export const typeTone = (row: TypeCompareRow): Grade => {
  if (row.only || row.gap === null) return "ungraded";
  if (row.gap <= 0) return "healthy";
  return row.here.grade === "critical" ? "critical" : "watch";
};
