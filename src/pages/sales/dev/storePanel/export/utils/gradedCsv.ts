// Utils
import { rowsToCsv } from "../../../../../../utils/csvExport";
import { buildHourRows, formatHourRange, hourSeverity } from "../../hourly/utils";
import { buildDeptRows, deptSeverity } from "../../subDepts/utils";
import { cell, gradeText, qtyCell } from "./cells";

// Interfaces
import type { GradingMetric } from "../../../../../../features/dev/devSalesLedgerSlice";
import type { HourlySale, SubSale } from "../../../../../../interfaces";
import type { PeriodRow } from "../../../interfaces";
import type { Weeks } from "../../interfaces";

/** What a list is graded on: the tab's threshold and its Sales or Qty. */
interface Grading {
  threshold: number;
  metric: GradingMetric;
}

const PERIOD_HEADINGS = [
  "Net Sales",
  "LW Net Sales",
  "vs LW %",
  "LY Net Sales",
  "vs LY %",
  "Units",
  "LW Units",
  "LY Units",
];

/** A row's three periods. A period it has nothing in is blank, not zero. */
const periods = (r: PeriodRow) => [
  cell(r.tw),
  r.hasLW ? cell(r.lw) : "",
  r.hasLW ? cell(r.vsLWPct) : "",
  r.hasLY ? cell(r.ly) : "",
  r.hasLY ? cell(r.vsLYPct) : "",
  qtyCell(r.qty),
  r.hasLW ? qtyCell(r.lwQty) : "",
  r.hasLY ? qtyCell(r.lyQty) : "",
];

/** The Sub depts list: one line a sub dept, in the tab's order and grades. */
export const subDeptsCsv = (w: Weeks<SubSale>, { threshold, metric }: Grading): string => {
  const { rows, coverage } = buildDeptRows(w.tw, w.lw, w.ly, threshold, metric);
  return rowsToCsv(
    ["Sub Dept #", "Sub Dept", ...PERIOD_HEADINGS, "Grade"],
    rows.map((r) => [
      r.id,
      r.desc,
      ...periods(r),
      gradeText(deptSeverity(r, coverage, threshold, metric)),
    ]),
  );
};

/** The Hourly list: one line an hour, first to last, with the tab's grades. */
export const hoursCsv = (w: Weeks<HourlySale>, { threshold, metric }: Grading): string => {
  const { rows, coverage } = buildHourRows(w.tw, w.lw, w.ly, threshold, metric);
  return rowsToCsv(
    ["Hour", ...PERIOD_HEADINGS, "Transactions", "LW Transactions", "LY Transactions", "Grade"],
    [...rows]
      .sort((a, b) => a.hour - b.hour)
      .map((r) => [
        formatHourRange(r.hour),
        ...periods(r),
        r.trans,
        r.hasLW ? r.lwTrans : "",
        r.hasLY ? r.lyTrans : "",
        gradeText(hourSeverity(r, coverage, threshold, metric)),
      ]),
  );
};
