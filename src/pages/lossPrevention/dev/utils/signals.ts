// Utils
import { formatCurrency2, getStoreName } from "../../../../utils";
import { applyStoreNumberToName } from "../../../../utils/storeIdentity";
import {
  cashierKeyOf,
  cashierLabelOf,
  hourOfLine,
  isExceptionLine,
  laneKeyOf,
  laneLabel,
} from "../../../../utils/exceptionLines";
import { ALL_TYPES, groupLines, totalsOf, usualOf } from "./lines";

// Interfaces
import type { ExceptionLine } from "../../../../api/exceptionLines";
import type { CashierDetails, Store } from "../../../../interfaces";
import type {
  BreakdownTile,
  Grade,
  LineTotals,
  ShareBand,
  ShareRow,
  Signal,
  TotalsRow,
  TxFlag,
} from "../interfaces";
import type { LpMetric, LpSubject } from "../../../../features/dev/devLossPreventionSlice";

/** The grading threshold a page starts on, in percent over the usual week. */
export const LP_DEFAULT_THRESHOLD = 5;

/** The usual week is the two weeks before, averaged. */
export const USUAL_WEEKS = 2;

/** One cashier or lane over this share of the lines counts as "in one place". */
export const CONCENTRATED_SHARE = 0.6;

/** A store's share moving less than this many points either way is steady. */
export const SHARE_BAND_PTS = 0.5;

/** The share of a type's usual transactions a "big" one has to be larger than. */
export const BIG_PERCENTILE = 0.95;

/** Fewer usual transactions of a type than this, and none is called big. */
export const BIG_MIN_SAMPLE = 5;

/** Worst first: Crit, Watch, OK, then the ungraded. */
export const GRADE_RANK: Record<Grade, number> = { critical: 0, watch: 1, healthy: 2, ungraded: 3 };

/** Percent change from the usual week, or null when there is no usual week to compare. */
export const pctChange = (now: number, usual: number): number | null =>
  usual > 0 ? ((now - usual) / usual) * 100 : null;

/** The grade rule, up is bad: over the threshold is Crit, any rise is Watch, flat or down is OK. */
export const gradeOf = (pct: number | null, threshold: number): Grade => {
  if (pct === null) return "ungraded";
  if (pct > threshold) return "critical";
  if (pct > 0) return "watch";
  return "healthy";
};

/** What a row is graded on: its dollars, or how many transactions. */
export const measureOf = (t: LineTotals, metric: LpMetric): number =>
  metric === "amount" ? t.amount : t.qty;

/** Exception types with no dollars, measured and graded on qty instead. */
export const QTY_TYPES = new Set(["No Sale"]);

/** What the page measures for the picked type: qty for a type with no dollars, else the page's metric. */
export const metricFor = (type: string, metric: LpMetric): LpMetric => (QTY_TYPES.has(type) ? "qty" : metric);

/**
 * Rows graded against their usual week: each row's usual comes from the row
 * with the same key in the weeks before. Worst first; within a grade, the
 * biggest rise first; the ungraded last, biggest first.
 */
export const gradeRows = (
  week: TotalsRow[],
  before: TotalsRow[],
  metric: LpMetric,
  threshold: number,
): Signal[] => {
  const usualByKey = new Map(before.map((r) => [r.key, usualOf(r.totals, USUAL_WEEKS)]));
  return week
    .map((r) => {
      const usual = usualByKey.get(r.key) ?? null;
      const pct = usual ? pctChange(measureOf(r.totals, metric), measureOf(usual, metric)) : null;
      return { ...r, usual, pct, grade: gradeOf(pct, threshold) };
    })
    .sort(
      (a, b) =>
        GRADE_RANK[a.grade] - GRADE_RANK[b.grade] ||
        (b.pct ?? -Infinity) - (a.pct ?? -Infinity) ||
        measureOf(b.totals, metric) - measureOf(a.totals, metric),
    );
};

/** Exception types graded against their usual, each on its own measure: a type with no dollars (No Sale) on qty. */
export const gradeTypeRows = (week: TotalsRow[], before: TotalsRow[], metric: LpMetric, threshold: number): Signal[] => {
  const part = (rows: TotalsRow[], qty: boolean) => rows.filter((r) => QTY_TYPES.has(r.key) === qty);
  return [
    ...gradeRows(part(week, false), part(before, false), metric, threshold),
    ...gradeRows(part(week, true), part(before, true), "qty", threshold),
  ].sort((a, b) => GRADE_RANK[a.grade] - GRADE_RANK[b.grade] || (b.pct ?? -Infinity) - (a.pct ?? -Infinity));
};

/** How many rows carry each grade, for the Crit, Watch and OK chips. */
export const gradeCounts = (rows: { grade: Grade }[]) => ({
  critical: rows.filter((r) => r.grade === "critical").length,
  watch: rows.filter((r) => r.grade === "watch").length,
  healthy: rows.filter((r) => r.grade === "healthy").length,
  ungraded: rows.filter((r) => r.grade === "ungraded").length,
});

/** The biggest group of some lines by a key, and its share of the lines. */
const topShare = (
  rows: ExceptionLine[],
  keyOf: (l: ExceptionLine) => string,
  labelOf: (l: ExceptionLine, key: string) => string,
) => {
  const top = groupLines(rows, keyOf, labelOf).sort((a, b) => b.totals.lineCount - a.totals.lineCount)[0];
  return top ? { label: top.label, share: top.totals.lineCount / rows.length } : null;
};

/**
 * The three "Where it breaks down" tiles for a cashier, lane or hour.
 *
 * More often and Bigger flag when this week is over the usual by more than the
 * threshold. The third asks whether one place explains it: for a cashier, one
 * lane; for a lane or an hour, one cashier. With no usual week, nothing flags.
 */
export const breakdownTiles = (
  signal: Signal,
  rows: ExceptionLine[],
  subject: LpSubject,
  threshold: number,
): BreakdownTile[] => {
  const { totals, usual } = signal;
  const over = (now: number, was: number | undefined) => {
    const pct = was === undefined ? null : pctChange(now, was);
    return pct !== null && pct > threshold;
  };
  const often: BreakdownTile = {
    id: "often",
    label: "More often",
    value: usual ? `${totals.trans} against ${Math.round(usual.trans)}` : `${totals.trans}, no usual yet`,
    fails: over(totals.trans, usual?.trans),
  };
  const bigger: BreakdownTile = {
    id: "bigger",
    label: "Bigger",
    value: usual
      ? `${formatCurrency2(totals.avgTicket)} against ${formatCurrency2(usual.avgTicket)}`
      : `${formatCurrency2(totals.avgTicket)}, no usual yet`,
    fails: over(totals.avgTicket, usual?.avgTicket),
  };
  const place =
    subject === "cashier"
      ? topShare(rows, laneKeyOf, (_l, k) => laneLabel(k))
      : topShare(rows, cashierKeyOf, cashierLabelOf);
  const pct = place ? Math.round(place.share * 100) : 0;
  const third: BreakdownTile =
    subject === "cashier"
      ? {
          id: "place",
          label: "In one place",
          value: place ? `${pct}% on ${place.label}` : "No lane recorded",
          fails: !!usual && !!place && place.share > CONCENTRATED_SHARE,
        }
      : {
          id: "cashier",
          label: "One cashier",
          value: place ? `${pct}% ${place.label}` : "No cashier recorded",
          fails: !!usual && !!place && place.share > CONCENTRATED_SHARE,
        };
  return [often, bigger, third];
};

/** The finding card's headline: how many of the tiles flag. */
export const findingHeadline = (tiles: BreakdownTile[]): string => {
  const fails = tiles.filter((t) => t.fails).length;
  if (fails >= 2) return "It stands out.";
  if (fails === 1) return "Worth a look.";
  return "In line with usual.";
};

/** The value below which a share p of the numbers sit (nearest rank). */
export const percentile = (values: number[], p: number): number => {
  if (!values.length) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[Math.min(sorted.length - 1, Math.ceil(p * sorted.length) - 1)];
};

/**
 * Why each of this week's transactions is flagged, if it is.
 *
 * Big for this store: larger than 95% of the same type's transactions in the
 * usual weeks (only once there are enough of them). Outside usual hours: rung
 * in an hour with no exceptions at all in the usual weeks. Same item again:
 * an item on two or more of this week's exception transactions.
 */
export const transactionFlags = (
  weekRows: ExceptionLine[],
  usualRows: ExceptionLine[],
): Map<string, TxFlag[]> => {
  const week = weekRows.filter(isExceptionLine);
  const usual = usualRows.filter(isExceptionLine);
  const bySale = (rows: ExceptionLine[]) =>
    groupLines(rows, (l) => l.sale_id, (_l, k) => k);

  const usualAmounts = new Map<string, number[]>();
  bySale(usual).forEach((g) => {
    const type = g.rows[0].sale_type;
    usualAmounts.set(type, [...(usualAmounts.get(type) ?? []), g.totals.amount]);
  });
  const usualHours = new Set(usual.map(hourOfLine).filter((h): h is number => h !== null));

  const salesByItem = new Map<string, Set<string>>();
  week.forEach((l) => {
    const code = l.product_code?.trim();
    if (!code) return;
    salesByItem.set(code, (salesByItem.get(code) ?? new Set()).add(l.sale_id));
  });

  const flags = new Map<string, TxFlag[]>();
  bySale(week).forEach((g) => {
    const out: TxFlag[] = [];
    const sample = usualAmounts.get(g.rows[0].sale_type) ?? [];
    if (sample.length >= BIG_MIN_SAMPLE && g.totals.amount > percentile(sample, BIG_PERCENTILE)) out.push("big");
    const hour = hourOfLine(g.rows[0]);
    if (usual.length && hour !== null && !usualHours.has(hour)) out.push("offHours");
    if (g.rows.some((l) => (salesByItem.get(l.product_code?.trim() ?? "")?.size ?? 0) >= 2)) out.push("sameItem");
    if (out.length) flags.set(g.key, out);
  });
  return flags;
};

/** Each store's share of the group's exceptions against its usual share; a larger share is the bad direction. */
export const shareRows = (rows: { key: string; label: string; ty: number; usual: number }[]): ShareRow[] => {
  const groupTy = rows.reduce((s, r) => s + r.ty, 0);
  const groupUsual = rows.reduce((s, r) => s + r.usual, 0);
  return rows.map((r) => {
    const share = groupTy ? (r.ty / groupTy) * 100 : 0;
    const usualShare = groupUsual ? (r.usual / groupUsual) * 100 : 0;
    const change = share - usualShare;
    const band: ShareBand = change > SHARE_BAND_PTS ? "larger" : change < -SHARE_BAND_PTS ? "smaller" : "steady";
    return { key: r.key, label: r.label, share, usualShare, change, worth: (groupTy * change) / 100, band };
  });
};

/** A store's key: its id and number together, since a few ids carry two store numbers. */
export const storeKeyOf = (d: Pick<CashierDetails, "storeid" | "store_number">) =>
  `${d.storeid}|${d.store_number}`;

/**
 * Store totals for the picked type from the per-store, per-type rows of
 * `cashiers/`. "All" adds every exception type together; tenders and notes
 * never count.
 */
export const storeTotalsOf = (details: CashierDetails[], type: string): TotalsRow[] => {
  const byStore = new Map<string, { label: string; rows: CashierDetails[] }>();
  details
    .filter((d) => isExceptionLine(d) && (type === ALL_TYPES || d.sale_type === type))
    .forEach((d) => {
      const k = storeKeyOf(d);
      const entry = byStore.get(k) ?? { label: d.store_name, rows: [] };
      entry.rows.push(d);
      byStore.set(k, entry);
    });
  return [...byStore.entries()].map(([key, { label, rows }]) => {
    const trans = rows.reduce((s, d) => s + (d.transaction_count ?? 0), 0);
    const amount = rows.reduce((s, d) => s + Math.abs(d.amount ?? 0), 0);
    return {
      key,
      label,
      totals: {
        trans,
        lineCount: rows.reduce((s, d) => s + (d.total_items ?? 0), 0),
        qty: rows.reduce((s, d) => s + Math.abs(d.qty ?? 0), 0),
        amount,
        avgTicket: trans ? amount / trans : 0,
      },
    };
  });
};

/** The totals of some lines, graded as one row against the usual lines: used for a whole store's figures. */
export const gradeLines = (
  key: string,
  label: string,
  weekRows: ExceptionLine[],
  usualRows: ExceptionLine[],
  metric: LpMetric,
  threshold: number,
): Signal =>
  gradeRows(
    [{ key, label, totals: totalsOf(weekRows) }],
    usualRows.length ? [{ key, label, totals: totalsOf(usualRows) }] : [],
    metric,
    threshold,
  )[0];

/** A store key's id and number. */
export const storeOfKey = (key: string) => {
  const [id, number] = key.split("|");
  return { storeid: Number(id), store_number: number ?? "" };
};

/**
 * Store rows with the names people know: the user's own store name, and for a
 * storeid that carries two store numbers, the number in the name rewritten to
 * this row's so the two never read the same.
 */
export const nameStores = <T extends TotalsRow>(rows: T[], assigned: Store[]): T[] => {
  const numbersById = new Map<number, string[]>();
  rows.forEach((r) => {
    const { storeid, store_number } = storeOfKey(r.key);
    numbersById.set(storeid, [...(numbersById.get(storeid) ?? []), store_number]);
  });
  return rows.map((r) => {
    const { storeid, store_number } = storeOfKey(r.key);
    const name = getStoreName(assigned, storeid, r.label);
    return { ...r, label: applyStoreNumberToName(name, store_number, numbersById.get(storeid) ?? []) };
  });
};

/** Each store's biggest exception type this week, by dollars. */
export const leadTypeByStore = (week: CashierDetails[]): Map<string, string> => {
  const best = new Map<string, { type: string; amount: number }>();
  week.filter(isExceptionLine).forEach((d) => {
    const k = storeKeyOf(d);
    const amount = Math.abs(d.amount ?? 0);
    if (amount > (best.get(k)?.amount ?? -1)) best.set(k, { type: d.sale_type, amount });
  });
  return new Map([...best.entries()].map(([k, v]) => [k, v.type]));
};
