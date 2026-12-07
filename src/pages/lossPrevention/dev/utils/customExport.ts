// Utils
import { rowsToCsv } from "../../../../utils/csvExport";
import {
  cashierKeyOf,
  cashierLabelOf,
  dayOfLine,
  hourOfLine,
  hourRangeLabel,
  laneKeyOf,
  laneLabel,
} from "../../../../utils/exceptionLines";
import { fig } from "./csv";
import { groupByItem, groupLines } from "./lines";

// Interfaces
import type { ExceptionLine } from "../../../../api/exceptionLines";
import type { CustomDim, CustomFigure, CustomTable } from "../interfaces";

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

/** A custom table as a CSV, closing on a line of its own when one is given. */
export const customCsv = ({ columns, rows }: CustomTable, close: string | null): string => {
  const cells = rows.map((r) => columns.map((c) => r[c.key] ?? ""));
  return rowsToCsv(columns.map((c) => c.label), close ? [...cells, [close]] : cells);
};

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
