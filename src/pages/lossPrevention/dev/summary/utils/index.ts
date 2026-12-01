// Utils
import { hourRangeLabel } from "../../../../../utils/exceptionLines";
import { formatMeasure } from "../../utils";
import { groupLines } from "../../utils/lines";
import { transactionFlags } from "../../utils/signals";

// Interfaces
import type { ExceptionLine } from "../../../../../api/exceptionLines";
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
