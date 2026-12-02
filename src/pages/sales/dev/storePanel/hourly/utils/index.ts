// Utils
import { shiftIso } from "../../../../../../utils/grading";
import { sameWeekDayLastYear } from "../../../../../../utils";
import {
  gradeBasis,
  gradeOnBasis,
  basisPct,
  severityRank,
  matchDatedRows,
  type Coverage,
  type GradeBasis,
} from "../../../utils/ledgerUtils";

// Interfaces
import type { GradingMetric } from "../../../../../../features/dev/devSalesLedgerSlice";
import type { HourCompareRow } from "../../../../../../components-dev/compare/hours/interfaces";
import type { HourlySale } from "../../../../../../interfaces";
import type { Severity } from "../../../../../../utils/severity";
import type {
  HourCta,
  HourRow,
  Row,
  HourSortColumn,
  HourSortState,
  WeekHourDay,
} from "../interfaces";

const ampm = (h: number) =>
  h === 0 ? "12 AM" : h < 12 ? `${h} AM` : h === 12 ? "12 PM" : `${h - 12} PM`;

export const formatHourRange = (h: number) =>
  `${ampm(h)} – ${ampm(h + 1 <= 23 ? h + 1 : 0)}`;

/**
 * Grade on last year only when it covers every day, else last week when that
 * does, else not at all. Coverage belongs to the list — every hour shares the
 * store's dates — not the row. See matchDatedRows.
 */
export const hourBasis = (r: HourRow, coverage: Coverage): GradeBasis =>
  gradeBasis({ hasLY: r.hasLY, hasLW: r.hasLW, ...coverage });

export const hourSeverity = (
  r: HourRow,
  coverage: Coverage,
  threshold: number,
  metric: GradingMetric,
): Severity | null => {
  const basis = hourBasis(r, coverage);
  return metric === "qty"
    ? gradeOnBasis(basis, r.vsLWQtyPct, r.vsLYQtyPct, threshold)
    : gradeOnBasis(basis, r.vsLWPct, r.vsLYPct, threshold);
};

export const getCta = (
  row: HourRow,
  coverage: Coverage,
  threshold: number,
  metric: GradingMetric,
): HourCta => {
  const basis = hourBasis(row, coverage);
  const sev = hourSeverity(row, coverage, threshold, metric);
  const lwPct = metric === "qty" ? row.vsLWQtyPct : row.vsLWPct;
  const lyPct = metric === "qty" ? row.vsLYQtyPct : row.vsLYPct;

  if (basis === null) {
    return {
      severity: null,
      text: `Not graded. Neither last week (${coverage.lwDayCount} of ${coverage.dayCount} days) nor last year (${coverage.lyDayCount} of ${coverage.dayCount} days) covers the whole week, so there's no full-week comparison to grade on.`,
    };
  }

  const onLY = basis === "LY";
  const primaryPeriod = basis;
  const primaryPct = onLY ? lyPct : lwPct;
  const pctStr = `${Math.abs(primaryPct).toFixed(2)}%`;
  const avgBasket = row.trans > 0 ? row.tw / row.trans : 0;
  const refTrans = onLY ? row.lyTrans : row.lwTrans;
  const refBasket = onLY
    ? row.lyTrans > 0
      ? row.ly / row.lyTrans
      : 0
    : row.lwTrans > 0
      ? row.lw / row.lwTrans
      : 0;
  const partialLyNote =
    !onLY && row.hasLY
      ? ` Last year covers only ${coverage.lyDayCount} of ${coverage.dayCount} days, so it isn't used to grade.`
      : "";
  const bothFull = onLY && row.hasLW;

  if (sev === "critical") {
    const transDrop =
      refTrans > 0 ? ((row.trans - refTrans) / refTrans) * 100 : null;
    const basketDiff =
      refBasket > 0 ? ((avgBasket - refBasket) / refBasket) * 100 : null;
    const isTrafficLoss = transDrop !== null && transDrop < -5;
    const isSpendDrop = basketDiff !== null && basketDiff < -3;
    if (isTrafficLoss && !isSpendDrop)
      return {
        severity: "critical",
        text: `Down ${pctStr} vs ${primaryPeriod} — traffic loss is the driver. Transactions down ${Math.abs(transDrop!).toFixed(2)}% while basket is holding. Check staffing and flow.${partialLyNote}`,
      };
    if (isSpendDrop && !isTrafficLoss)
      return {
        severity: "critical",
        text: `Down ${pctStr} vs ${primaryPeriod} — spend compression is the driver. Traffic held but avg basket dropped. Look at mix shift or promoted item performance.${partialLyNote}`,
      };
    return {
      severity: "critical",
      text: `Down ${pctStr} vs ${primaryPeriod} — exceeds the ${threshold}% threshold. Both traffic and spend show pressure. Investigate staffing, promotions, and item availability.${partialLyNote}`,
    };
  }
  if (sev === "watch") {
    const secondaryNote = bothFull
      ? lwPct >= 0
        ? ` Recovering vs LW — may be stabilizing.`
        : ` LW also soft — monitor before escalating.`
      : "";
    return {
      severity: "watch",
      text: `Down ${pctStr} vs ${primaryPeriod} — within the watch band.${secondaryNote}${partialLyNote}`,
    };
  }
  const secondaryHealthNote = bothFull
    ? lwPct < 0
      ? ` LW is softer — watch for a developing trend.`
      : ` LW also positive.`
    : "";
  return {
    severity: "healthy",
    text: `At or above ${primaryPeriod}.${secondaryHealthNote}${partialLyNote} Traffic and spend contributing positively.`,
  };
};

/**
 * The store's hours for the week, graded and sorted worst first, with the day
 * coverage they were graded on.
 */
export const buildHourRows = (
  hourlySales: HourlySale[],
  hourlySalesLastWeek: HourlySale[],
  hourlySalesLastYear: HourlySale[],
  threshold: number,
  gradingMetric: GradingMetric,
): { rows: HourRow[]; coverage: Coverage } => {
  const isQty = gradingMetric === "qty";
  const buildMap = (src: HourlySale[]) =>
    src.reduce(
      (acc: Record<number, { net: number; trans: number; qty: number }>, h) => {
        if (!acc[h.hour]) acc[h.hour] = { net: 0, trans: 0, qty: 0 };
        acc[h.hour].net += h.total_sales - h.total_tax;
        acc[h.hour].trans += h.transactions;
        acc[h.hour].qty += h.qty;
        return acc;
      },
      {},
    );

  const twMap = buildMap(hourlySales);
  const lwMap = buildMap(hourlySalesLastWeek);
  const lyMap = buildMap(hourlySalesLastYear);

  // Same day-matching the sub-dept list and the KPI header do. The LW/LY
  // arrays are filtered upstream to the days that matched; `hourlySales` is
  // the whole TW week. Comparing a seven-day 4 PM against a three-day 4 PM
  // is not a busy hour, it is two different questions.
  const matched = matchDatedRows(
    hourlySales,
    hourlySalesLastWeek,
    hourlySalesLastYear,
  );
  const twForLW = buildMap(matched.twForLW);
  const twForLY = buildMap(matched.twForLY);
  const coverage = matched.coverage;

  const allHours = Array.from(
    new Set(
      [...Object.keys(twMap), ...Object.keys(lwMap), ...Object.keys(lyMap)].map(
        Number,
      ),
    ),
  ).sort((a, b) => a - b);

  const sorted = allHours
    .map((h) => {
      const tw = twMap[h]?.net ?? 0;
      const lw = lwMap[h]?.net ?? 0;
      const ly = lyMap[h]?.net ?? 0;
      const qty = twMap[h]?.qty ?? 0;
      const lwQty = lwMap[h]?.qty ?? 0;
      const lyQty = lyMap[h]?.qty ?? 0;
      return {
        hour: h,
        tw,
        lw,
        ly,
        trans: twMap[h]?.trans ?? 0,
        lwTrans: lwMap[h]?.trans ?? 0,
        lyTrans: lyMap[h]?.trans ?? 0,
        qty,
        lwQty,
        lyQty,
        hasLW: lw > 0,
        hasLY: ly > 0,
        vsLWPct: lw ? (((twForLW[h]?.net ?? 0) - lw) / lw) * 100 : 0,
        vsLYPct: ly ? (((twForLY[h]?.net ?? 0) - ly) / ly) * 100 : 0,
        vsLWQtyPct: lwQty
          ? (((twForLW[h]?.qty ?? 0) - lwQty) / lwQty) * 100
          : 0,
        vsLYQtyPct: lyQty
          ? (((twForLY[h]?.qty ?? 0) - lyQty) / lyQty) * 100
          : 0,
      };
    })
    .sort((a, b) => {
      const rankDiff =
        severityRank(hourSeverity(a, coverage, threshold, gradingMetric)) -
        severityRank(hourSeverity(b, coverage, threshold, gradingMetric));
      if (rankDiff !== 0) return rankDiff;
      const ap = isQty
        ? basisPct(hourBasis(a, coverage), a.vsLWQtyPct, a.vsLYQtyPct)
        : basisPct(hourBasis(a, coverage), a.vsLWPct, a.vsLYPct);
      const bp = isQty
        ? basisPct(hourBasis(b, coverage), b.vsLWQtyPct, b.vsLYQtyPct)
        : basisPct(hourBasis(b, coverage), b.vsLWPct, b.vsLYPct);
      return ap === null || bp === null ? a.hour - b.hour : ap - bp;
    });
  return { rows: sorted, coverage };
};

/**
 * One point per day of the full week for one hour (TY, LW, LY), from the
 * unfiltered raw hourly rows: the chart ignores a single-day pick.
 */
export const buildWeekHourDays = (
  selectedHour: number,
  rawHourly: HourlySale[],
  rawLWHourly: HourlySale[],
  rawLYHourly: HourlySale[],
): WeekHourDay[] => {
  const tyDates = Array.from(
    new Set(rawHourly.map((h) => h.sale_date.split("T")[0])),
  ).sort();

  const sumFor = (src: HourlySale[], dateStr: string) =>
    src
      .filter(
        (h) => h.hour === selectedHour && h.sale_date.split("T")[0] === dateStr,
      )
      .reduce((acc, h) => acc + (h.total_sales - h.total_tax), 0);

  return tyDates.map((tyDate) => {
    const lwDate = shiftIso(tyDate, -7);
    const lyDate = sameWeekDayLastYear(tyDate).date;
    const label = new Date(tyDate + "T12:00:00").toLocaleDateString("en-US", {
      weekday: "short",
    });
    return {
      label,
      tw: sumFor(rawHourly, tyDate),
      lw: sumFor(rawLWHourly, lwDate),
      ly: sumFor(rawLYHourly, lyDate),
    };
  });
};

export const nextHourSort = (
  prev: HourSortState,
  column: HourSortColumn,
): HourSortState => {
  if (prev?.column !== column) return { column, direction: "desc" };
  if (prev.direction === "desc") return { column, direction: "asc" };
  return null;
};

const hourSortValue = (row: HourRow, column: HourSortColumn, isQty: boolean) =>
  column === "ty"
    ? isQty
      ? row.qty
      : row.tw
    : column === "vsLW"
      ? isQty
        ? row.vsLWQtyPct
        : row.vsLWPct
      : isQty
        ? row.vsLYQtyPct
        : row.vsLYPct;

export const sortHourRows = (
  rows: HourRow[],
  sort: HourSortState,
  isQty: boolean,
) =>
  sort
    ? [...rows].sort((a, b) => {
        const diff =
          hourSortValue(a, sort.column, isQty) -
          hourSortValue(b, sort.column, isQty);
        return sort.direction === "desc" ? -diff : diff;
      })
    : rows;

/** Change against a reference, in percent. */
export const pctChange = (value: number, ref: number) =>
  ((value - ref) / ref) * 100;

/** Average basket: net sales over transactions, 0 with none. */
export const basket = (net: number, trans: number) =>
  trans > 0 ? net / trans : 0;

/** A real minus, not a hyphen: these sit in tabular figures beside a plus. */
export const MINUS = "−";

/** The store-against-store hour list's columns: hour, the two bars, the gap. */
export const HOUR_COLS = "70px minmax(90px,2fr) 104px";

/** An hour as a short clock label, e.g. 9a or 12p. */
export const hourLabel = (h: number) => {
  const suffix = h < 12 ? "a" : "p";
  const twelve = h % 12 === 0 ? 12 : h % 12;
  return `${twelve}${suffix}`;
};

/** An hour's figure in the chosen metric: units, or net sales. */
export const value = (h: HourlySale, metric: GradingMetric) =>
  metric === "qty" ? h.qty : h.total_sales - h.total_tax;

/** Hourly rows totalled by hour in the chosen metric. */
export const byHour = (rows: HourlySale[], metric: GradingMetric) =>
  rows.reduce<Record<number, number>>((acc, h) => {
    acc[h.hour] = (acc[h.hour] ?? 0) + value(h, metric);
    return acc;
  }, {});

/** A sale date's yyyy-mm-dd part. */
export const day = (v: string) => (v ?? "").split("T")[0];

/** The hourly signal list's sortable heading. */
export const HEAD =
  "flex items-center gap-0.5 text-[11.5px] font-semibold uppercase tracking-wide text-content/95 hover:text-content flex-shrink-0";

/** Three weeks of hourly rows for one store: this week, last week, last year. */
export type HourWeeks = {
  tw: HourlySale[];
  lw: HourlySale[];
  ly: HourlySale[];
};

/** The store-against-store hour list: every hour either store traded in any
 *  period, the open store's figure against the counterpart's, and the gap in
 *  each period. An hour one of them is shut for is a finding, not a row to
 *  drop. */
export const compareHourRows = (
  mine: HourWeeks,
  theirs: HourWeeks,
  metric: GradingMetric,
): Row[] => {
  const mineTw = byHour(mine.tw, metric);
  const mineLw = byHour(mine.lw, metric);
  const mineLy = byHour(mine.ly, metric);
  const theirTw = byHour(theirs.tw, metric);
  const theirLw = byHour(theirs.lw, metric);
  const theirLy = byHour(theirs.ly, metric);

  const hours = [
    ...new Set(
      [mineTw, mineLw, mineLy, theirTw, theirLw, theirLy]
        .flatMap((m) => Object.keys(m))
        .map(Number),
    ),
  ].sort((x, y) => x - y);

  return hours.map((h) => {
    const a = mineTw[h] ?? 0;
    const b = theirTw[h] ?? 0;
    return {
      hour: h,
      label: hourLabel(h),
      a,
      b,
      tyDiff: a - b,
      lwDiff: (mineLw[h] ?? 0) - (theirLw[h] ?? 0),
      lyDiff: (mineLy[h] ?? 0) - (theirLy[h] ?? 0),
    };
  });
};

/** Both stores' weeks as the shared Hours compare's rows: this week, last week as the baseline, and transactions. */
export const sideBySideRows = (
  mine: Pick<HourWeeks, "tw" | "lw">,
  theirs: Pick<HourWeeks, "tw" | "lw">,
  metric: GradingMetric,
): HourCompareRow[] => {
  const mineTw = byHour(mine.tw, metric);
  const mineLw = byHour(mine.lw, metric);
  const theirTw = byHour(theirs.tw, metric);
  const theirLw = byHour(theirs.lw, metric);
  const trans = (rows: HourlySale[]) =>
    rows.reduce<Record<number, number>>((acc, h) => {
      acc[h.hour] = (acc[h.hour] ?? 0) + (h.transactions ?? 0);
      return acc;
    }, {});
  const mineTrans = trans(mine.tw);
  const theirTrans = trans(theirs.tw);
  const hours = [
    ...new Set([mineTw, mineLw, theirTw, theirLw].flatMap((m) => Object.keys(m)).map(Number)),
  ].sort((x, y) => x - y);
  return hours.map((h) => ({
    hour: h,
    label: hourLabel(h),
    mine: mineTw[h] ?? 0,
    theirs: theirTw[h] ?? 0,
    // A store with no last week at all has nothing to tick, not a zero.
    mineUsual: mine.lw.length ? (mineLw[h] ?? 0) : null,
    theirsUsual: theirs.lw.length ? (theirLw[h] ?? 0) : null,
    mineTrans: mineTrans[h] ?? 0,
    theirsTrans: theirTrans[h] ?? 0,
  }));
};

/** The hour list's bars and gaps. In money each store's figure is drawn as
 *  it is; in mix each hour is its share of that store's day, so two stores of
 *  different sizes can be read against each other. */
export const hourBars = (
  rows: Row[],
  mode: "money" | "mix",
  fmt: (v: number) => string,
) => {
  const mineTotal = rows.reduce((t, r) => t + r.a, 0);
  const theirsTotal = rows.reduce((t, r) => t + r.b, 0);
  const shareMine = (r: Row) => (mineTotal > 0 ? (r.a / mineTotal) * 100 : 0);
  const shareTheirs = (r: Row) =>
    theirsTotal > 0 ? (r.b / theirsTotal) * 100 : 0;

  const barMax =
    mode === "money"
      ? Math.max(1, ...rows.flatMap((r) => [r.a, r.b]))
      : Math.max(1, ...rows.flatMap((r) => [shareMine(r), shareTheirs(r)]));

  const widthOf = (v: number) => Math.min(100, (v / barMax) * 100) + "%";
  const gapOf = (r: Row) =>
    mode === "money" ? r.tyDiff : shareMine(r) - shareTheirs(r);
  const gapText = (r: Row) => {
    const g = gapOf(r);
    const sign = g >= 0 ? "+" : MINUS;
    return mode === "money"
      ? sign + fmt(Math.abs(g))
      : sign + Math.abs(g).toFixed(1) + " pts";
  };

  return { shareMine, shareTheirs, widthOf, gapOf, gapText };
};
