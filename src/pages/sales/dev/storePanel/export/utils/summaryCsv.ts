// Utils
import { rowsToCsv } from "../../../../../../utils/csvExport";
import { computeDayMatchedTotals } from "../../../utils/ledgerUtils";
import { avgBasket, weekOf } from "../../summary/utils/recapDays";
import { priceShares } from "../../summary/utils/recapMix";
import { moneyForDates } from "../../summary/utils/recapMoney";
import { combineExceptions, combineMix } from "../../summary/utils/recapPeriod";
import { cell, change, qtyCell } from "./cells";
import { fmtDate } from "./index";

// Interfaces
import type { DayDot, HourlySale, SubSale } from "../../../../../../interfaces";
import type {
  RecapDay,
  RecapExceptions,
  RecapMix,
} from "../../summary/interfaces";

const DAY_HEADINGS = [
  "Date",
  "Net Sales",
  "LW Net Sales",
  "vs LW %",
  "LY Net Sales",
  "vs LY %",
  "Tax",
  "Sales With Tax",
  "Baskets",
  "Avg Basket",
  "Units",
  "Pounds",
  "Items",
  "Regular Price %",
  "On Sale %",
];

/** Summary's cards a day a line, then the week. The week's changes count only
 *  the days that have a match, as the figures above the tabs do. */
export const dayByDayCsv = (
  days: RecapDay[],
  dots: DayDot[],
  subs: SubSale[],
  hourly: HourlySale[],
  mixes: Record<string, RecapMix>,
): string => {
  const line = (
    name: string,
    day: RecapDay,
    dates: string[],
    lw: { net: number | null; pct: number | null },
    ly: { net: number | null; pct: number | null },
  ) => {
    const money = moneyForDates(subs, dates, day.net);
    const mix = combineMix(dates.map((d) => ({ status: "ready", mix: mixes[d] })));
    const shares = mix.status === "ready" ? priceShares(mix.mix) : null;
    return [
      name,
      cell(day.net),
      cell(lw.net),
      cell(lw.pct),
      cell(ly.net),
      cell(ly.pct),
      cell(money.tax),
      cell(money.withTax),
      day.transactions,
      cell(avgBasket(day.net, day.transactions)),
      qtyCell(day.units),
      qtyCell(day.pounds),
      mix.status === "ready" ? mix.mix.items : "",
      cell(shares?.regular, 1),
      cell(shares?.promo, 1),
    ];
  };
  const rows = days.map((d) => {
    const dot = dots.find((x) => x.sale_date.startsWith(d.date));
    const against = (net: number | null) => ({ net, pct: change(d.net, net) });
    return line(
      fmtDate(d.date),
      d,
      [d.date],
      against(dot?.lwNet ?? null),
      against(dot?.lyNet ?? null),
    );
  });
  if (days.length > 1) {
    const t = computeDayMatchedTotals(dots);
    rows.push(
      line(
        "Week",
        weekOf(days, hourly),
        days.map((d) => d.date),
        { net: t.hasLW ? t.lwTotal : null, pct: t.hasLW ? t.vsLWPct : null },
        { net: t.hasLY ? t.lyTotal : null, pct: t.hasLY ? t.vsLYPct : null },
      ),
    );
  }
  return rowsToCsv(DAY_HEADINGS, rows);
};

/** Each exception type a day a line, then the week's. A No Sale rings nothing,
 *  so its qty and amount are blank. */
export const exceptionsCsv = (
  byDay: Record<string, RecapExceptions>,
  dates: string[],
): string => {
  const lines = (name: string, of: string[]) =>
    combineExceptions(byDay, of).types.map((t) => [
      name,
      t.label,
      t.transactions,
      qtyCell(t.qty),
      cell(t.amount),
    ]);
  return rowsToCsv(
    ["Date", "Exception", "Transactions", "Qty", "Amount"],
    [
      ...dates.flatMap((d) => lines(fmtDate(d), [d])),
      ...(dates.length > 1 ? lines("Week", dates) : []),
    ],
  );
};
