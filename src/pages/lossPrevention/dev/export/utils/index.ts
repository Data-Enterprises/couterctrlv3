// Utils
import { clockOfLine } from "../../../../../utils/exceptionLines";
import { fig, GRADE_NAME } from "../../utils/csv";
import { groupByType, groupLines } from "../../utils/lines";
import { filterTxRows, FLAG_LABEL, FLAG_ORDER, txRowsOf } from "../../utils/rows";
import { metricFor, transactionFlags } from "../../utils/signals";

// Interfaces
import type { ExceptionLine } from "../../../../../api/exceptionLines";
import type { OptionChip } from "../../../../../components-dev/export/interfaces";
import type { LpMetric, LpSubject, LpTxFilters } from "../../../../../features/dev/devLossPreventionSlice";
import type { CsvTable, Grade, Signal } from "../../interfaces";
import type { LpExportList, LpPreset } from "../interfaces";

/** The presets, in the order the store panel's tabs run: the graded summaries, then the rows behind them. */
export const LP_PRESET_GROUPS: { title: string; presets: LpPreset[] }[] = [
  {
    title: "Summaries",
    presets: [
      { id: "types", label: "Types", what: "Each exception type against its usual week, with its grade", per: "Per type" },
      { id: "cashiers", label: "Cashiers", what: "Each cashier against their own usual week, with their grade", per: "Per cashier" },
      { id: "lanes", label: "Lanes", what: "Each lane against its usual week, with its grade", per: "Per lane" },
      { id: "hours", label: "Hourly", what: "Each hour of the day against its usual week, with its grade", per: "Per hour" },
    ],
  },
  {
    title: "Detail",
    presets: [
      { id: "transactions", label: "Transactions", what: "Flags, trans ID, date, time, lane, cashier, type, qty and amount", per: "Per transaction" },
      { id: "items", label: "Items", what: "Every item on the exceptions, with its usual qty", per: "Per item" },
    ],
  },
];

/** Every preset, in that order. */
export const LP_PRESETS = LP_PRESET_GROUPS.flatMap((g) => g.presets);

/** The presets that name cashiers, so their file closes on the disclaimer. */
export const NAMES_CASHIERS = new Set<LpExportList>(["cashiers", "transactions"]);

/** The grades the Cashiers preset can be narrowed to. */
export const GRADE_CHIPS: OptionChip<Grade>[] = (["critical", "watch", "healthy", "ungraded"] as Grade[]).map(
  (id) => ({ id, label: GRADE_NAME[id], tone: id }),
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
