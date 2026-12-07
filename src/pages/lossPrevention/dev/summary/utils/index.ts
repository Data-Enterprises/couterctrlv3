// Utils
import { hourRangeLabel } from "../../../../../utils/exceptionLines";
import { arrowTag, formatMeasure, kpiMeasure } from "../../utils";
import { groupLines } from "../../utils/lines";
import { pctChange, transactionFlags } from "../../utils/signals";

// Interfaces
import type { ExceptionLine } from "../../../../../api/exceptionLines";
import type { LpMetric } from "../../../../../features/dev/devLossPreventionSlice";
import type { HourBar } from "../../interfaces";
import type { HourFact } from "../interfaces";

/** The Summary cards' frame, the same as Sales' Summary cards. */
export const SUMMARY_CARD = "rounded-[10px] border border-brand_line bg-brand_paper shadow-card";


/** The facts beside the hourly chart: the busiest hour, the transactions outside usual hours, and the biggest single one. */
export const hourFacts = (week: ExceptionLine[], usual: ExceptionLine[], bars: HourBar[]): HourFact[] => {
  const busiest = [...bars].sort((a, b) => b.now - a.now)[0];
  const offHours = [...transactionFlags(week, usual).values()].filter((f) => f.includes("offHours")).length;
  const biggest = groupLines(week, (l) => l.sale_id, (l) => l.sale_type).sort((a, b) => b.totals.amount - a.totals.amount)[0];
  return [
    { label: "Busiest hour", value: busiest && busiest.now > 0 ? hourRangeLabel(busiest.hour) : "—" },
    { label: "Outside its usual hours", value: `${offHours} transaction${offHours === 1 ? "" : "s"}` },
    { label: "Biggest single", value: biggest ? `${formatMeasure(biggest.totals.amount, "amount")} ${biggest.label.toLowerCase()}` : "—" },
  ];
};

/** An hour's tooltip, as Sales' hour tooltip reads: its exceptions, its usual, the change, its share of the week, transactions and qty. */
export const hourTipRows = (bar: HourBar, weekNow: number, metric: LpMetric): [string, string][] => {
  const pct = pctChange(bar.now, bar.usual);
  return [
    ["Exceptions", kpiMeasure(bar.now, metric)],
    ["Usual", kpiMeasure(bar.usual, metric)],
    ["vs usual", pct === null ? "—" : arrowTag(pct, "%", 2)],
    ["Share of the week", weekNow > 0 ? `${((bar.now / weekNow) * 100).toFixed(1)}%` : "—"],
    ["Transactions", bar.trans > 0 ? Math.round(bar.trans).toLocaleString("en-US") : "—"],
    ["Qty", Math.round(bar.qty).toLocaleString("en-US")],
  ];
};
