// Utils
import { hourOfLine, hourRangeLabel } from "../../../../../utils/exceptionLines";
import { formatMeasure } from "../../utils";
import { groupLines, totalsOf } from "../../utils/lines";
import { measureOf, transactionFlags, USUAL_WEEKS } from "../../utils/signals";

// Interfaces
import type { ExceptionLine } from "../../../../../api/exceptionLines";
import type { LpMetric } from "../../../../../features/dev/devLossPreventionSlice";
import type { HourBar, HourFact } from "../interfaces";

/** The Summary cards' frame, the same as Sales' Summary cards. */
export const SUMMARY_CARD = "rounded-[10px] border border-brand_line bg-brand_paper shadow-card";

/** An hour as the short label under its bar: "5p". */
const shortHour = (h: number) => `${h % 12 === 0 ? 12 : h % 12}${h < 12 ? "a" : "p"}`;

/** The hourly card's bars: each trading hour this week against the same hour's usual week. */
export const hourBars = (week: ExceptionLine[], usual: ExceptionLine[], metric: LpMetric): HourBar[] => {
  const hours = [...week, ...usual].map(hourOfLine).filter((h): h is number => h !== null);
  if (!hours.length) return [];
  const fig = (rows: ExceptionLine[], h: number) => measureOf(totalsOf(rows.filter((l) => hourOfLine(l) === h)), metric);
  const out: HourBar[] = [];
  for (let h = Math.min(...hours); h <= Math.max(...hours); h++) {
    out.push({ hour: h, label: shortHour(h), now: fig(week, h), usual: fig(usual, h) / USUAL_WEEKS });
  }
  return out;
};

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
