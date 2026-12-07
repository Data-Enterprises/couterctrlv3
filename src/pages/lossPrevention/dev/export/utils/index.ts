// Utils
import {
  cashierKeyOf,
  cashierLabelOf,
  clockOfLine,
  dayOfLine,
  hourOfLine,
  hourRangeLabel,
  laneKeyOf,
  laneLabel,
} from "../../../../../utils/exceptionLines";
import { fig, GRADE_NAME } from "../../utils/csv";
import { groupByItem, groupByType, groupLines } from "../../utils/lines";
import { filterTxRows, FLAG_LABEL, FLAG_ORDER, txRowsOf } from "../../utils/rows";
import { metricFor, transactionFlags } from "../../utils/signals";

// Interfaces
import type { ExceptionLine } from "../../../../../api/exceptionLines";
import type { LpMetric, LpSubject, LpTxFilters } from "../../../../../features/dev/devLossPreventionSlice";
import type { CsvTable, Grade, Signal } from "../../interfaces";
import type { CustomDim, CustomFigure, CustomTable, LpExportList } from "../interfaces";

/** The presets, in the order the store panel's tabs run. */
export const LP_PRESETS: { id: LpExportList; label: string; what: string }[] = [
  { id: "types", label: "Types", what: "Each exception type against its usual week, with its grade" },
  { id: "cashiers", label: "Cashiers", what: "Each cashier against their own usual week, with their grade" },
  { id: "lanes", label: "Lanes", what: "Each lane against its usual week, with its grade" },
  { id: "hours", label: "Hourly", what: "Each hour of the day against its usual week, with its grade" },
  { id: "transactions", label: "Transactions", what: "Flags, trans ID, date, time, lane, cashier, type, qty and amount" },
  { id: "items", label: "Items", what: "Every item on the exceptions, with its usual qty" },
];

/** The presets that name cashiers, so their file closes on the disclaimer. */
export const NAMES_CASHIERS = new Set<LpExportList>(["cashiers", "transactions"]);

/** The grades the Cashiers preset can be narrowed to. */
export const GRADE_CHIPS: { id: Grade; label: string }[] = (["critical", "watch", "healthy", "ungraded"] as Grade[]).map(
  (id) => ({ id, label: GRADE_NAME[id] }),
);

/** Each graded list's leading columns and what a row puts in them. */
const LEAD: Record<LpSubject, { head: string[]; cells: (s: Signal) => string[] }> = {
  cashier: { head: ["Cashier #", "Cashier"], cells: (s) => [s.key, s.label] },
  lane: { head: ["Lane"], cells: (s) => [s.label] },
  type: { head: ["Type"], cells: (s) => [s.label] },
  hour: { head: ["Hour"], cells: (s) => [s.label] },
};

/** An hour's place in the day; a line with no time goes last. */
const hourOrder = (key: string) => (key === "" ? 24 : Number(key));

/**
 * A graded list as a table: every figure this week and in the usual week, the
 * change the grade reads and what it was graded on. Hours run through the day;
 * the rest keep the list's order.
 */
export const gradedTable = (subject: LpSubject, signals: Signal[], metric: LpMetric): CsvTable => {
  const ordered = subject === "hour" ? [...signals].sort((a, b) => hourOrder(a.key) - hourOrder(b.key)) : signals;
  return {
    head: [
      ...LEAD[subject].head,
      "Grade",
      "Change vs usual %",
      "Graded on",
      "Amount",
      "Usual amount",
      "Qty",
      "Usual qty",
      "Transactions",
      "Usual transactions",
      "Avg ticket",
      "Usual avg ticket",
    ],
    rows: ordered.map((s) => [
      ...LEAD[subject].cells(s),
      GRADE_NAME[s.grade],
      fig(s.pct),
      (subject === "type" ? metricFor(s.key, metric) : metric) === "qty" ? "Qty" : "Amount",
      fig(s.totals.amount),
      fig(s.usual?.amount),
      fig(s.totals.qty),
      fig(s.usual?.qty),
      s.totals.trans,
      fig(s.usual?.trans),
      fig(s.totals.avgTicket),
      fig(s.usual?.avgTicket),
    ]),
  };
};

/**
 * The exception transactions in the tab's order, with the tab's filters or,
 * with null, every one. A transaction lists every flag and type it carries.
 */
export const transactionsTable = (
  week: ExceptionLine[],
  usual: ExceptionLine[],
  filters: LpTxFilters | null,
): CsvTable => {
  const flags = transactionFlags(week, usual);
  const all = txRowsOf(week, flags);
  const linesOf = new Map(groupLines(week, (l) => l.sale_id, (_l, k) => k).map((g) => [g.key, g.rows]));
  return {
    head: ["Flags", "Trans ID", "Date", "Time", "Lane", "Cashier #", "Cashier", "Type", "Qty", "Amount"],
    rows: (filters ? filterTxRows(all, filters) : all).map((r) => {
      const lines = linesOf.get(r.saleId) ?? [];
      const own = flags.get(r.saleId) ?? [];
      return [
        FLAG_ORDER.filter((f) => own.includes(f)).map((f) => FLAG_LABEL[f]).join("; "),
        r.number,
        r.saleDate,
        lines[0] ? clockOfLine(lines[0]) : "",
        r.lane,
        r.cashierKey,
        r.cashier,
        groupByType(lines).map((g) => g.key).join("; "),
        fig(r.qty),
        fig(r.total),
      ];
    }),
  };
};

/** What a custom export can group by, in the order its columns run. */
export const CUSTOM_DIMS: { key: CustomDim; label: string }[] = [
  { key: "day", label: "Day" },
  { key: "hour", label: "Hour" },
  { key: "cashier", label: "Cashier" },
  { key: "lane", label: "Lane" },
  { key: "type", label: "Type" },
  { key: "item", label: "Item" },
];

/** The figures a custom export can show. */
export const CUSTOM_FIGURES: { key: CustomFigure; label: string }[] = [
  { key: "trans", label: "Transactions" },
  { key: "qty", label: "Qty" },
  { key: "amount", label: "Amount" },
  { key: "avgTicket", label: "Avg ticket" },
  { key: "biggest", label: "Biggest transaction" },
];

/** How each dimension groups a line and names it. Two cashiers with one name stay apart by number. */
const DIM_OF: Record<CustomDim, { key: (l: ExceptionLine) => string; label: (l: ExceptionLine) => string }> = {
  day: { key: dayOfLine, label: dayOfLine },
  hour: {
    key: (l) => String(hourOfLine(l) ?? ""),
    label: (l) => {
      const h = hourOfLine(l);
      return h === null ? "No time" : hourRangeLabel(h);
    },
  },
  cashier: { key: cashierKeyOf, label: cashierLabelOf },
  lane: { key: laneKeyOf, label: (l) => laneLabel(laneKeyOf(l)) },
  type: { key: (l) => l.sale_type, label: (l) => l.sale_type },
  item: { key: (l) => groupByItem([l])[0].key, label: (l) => groupByItem([l])[0].label },
};

/** The biggest single transaction in some lines, in dollars. */
const biggestOf = (rows: ExceptionLine[]): number =>
  Math.max(0, ...groupLines(rows, (l) => l.sale_id, (_l, k) => k).map((t) => t.totals.amount));

/**
 * A custom export: the exceptions grouped by the picked dimensions, each group
 * added up as the page adds it. Days and hours run in order; within them, and
 * otherwise, the biggest dollars come first.
 */
export const customTable = (week: ExceptionLine[], dims: Set<string>, figures: Set<string>): CustomTable => {
  const by = CUSTOM_DIMS.filter((d) => dims.has(d.key));
  const show = CUSTOM_FIGURES.filter((f) => figures.has(f.key));
  const columns = [...by, ...show].map(({ key, label }) => ({ key, label }));
  if (!columns.length) return { columns, rows: [] };
  const placeOf = (l: ExceptionLine) =>
    `${dims.has("day") ? dayOfLine(l) : ""}${dims.has("hour") ? String(hourOfLine(l) ?? 24).padStart(2, "0") : ""}`;
  const groups = groupLines(week, (l) => by.map((d) => DIM_OF[d.key].key(l)).join("|"), (_l, k) => k).sort(
    (a, b) => placeOf(a.rows[0]).localeCompare(placeOf(b.rows[0])) || b.totals.amount - a.totals.amount,
  );
  return {
    columns,
    rows: groups.map(({ rows, totals }) =>
      Object.fromEntries([
        ...by.map((d) => [d.key, DIM_OF[d.key].label(rows[0])]),
        ...show.map((f) => [f.key, String(fig(f.key === "biggest" ? biggestOf(rows) : totals[f.key]))]),
      ]),
    ),
  };
};
