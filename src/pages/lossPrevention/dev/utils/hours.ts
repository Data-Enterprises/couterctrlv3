// Utils
import { hourOfLine } from "../../../../utils/exceptionLines";
import { totalsOf } from "./lines";
import { measureOf, USUAL_WEEKS } from "./signals";

// Interfaces
import type { ExceptionLine } from "../../../../api/exceptionLines";
import type { LpMetric } from "../../../../features/dev/devLossPreventionSlice";
import type { HourBar } from "../interfaces";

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
