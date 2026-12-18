// Utils
import { formatBigNumber, formatCurrency2 } from "../../../../utils";

// Interfaces
import type { CompareGate } from "../../interfaces";
import type { HourCompareMode, HourCompareRow, HourSummaryCell, HourTone, HourUnit, HourValues, HourWords } from "../interfaces";

/** The hour list's columns, as the Types and Sub dept compare lists: tone dot, hour, gap, trans. */
export const HOUR_ROW_COLS = "10px minmax(0,1fr) 92px 64px";

/** The hour list's share of the panel, as Sales' compare lists. */
export const HOUR_LIST_WIDTH = "39.5%";

/** The hour list's skeleton: its width, then gap and trans as HOUR_ROW_COLS lays them out. */
export const HOURS_SKELETON = { listWidth: HOUR_LIST_WIDTH, cols: ["92px", "64px"], dot: true };

/** Each tone's dot on the list. */
export const HOUR_TONE_DOT: Record<HourTone, string> = {
  critical: "bg-red-500",
  watch: "bg-amber-400",
  healthy: "bg-emerald-500",
  none: "bg-ungraded",
};

/** A figure in full: dollars to the cent, or a count. */
export const fullFigure = (v: number, unit: HourUnit): string => (unit === "money" ? formatCurrency2(v) : formatBigNumber(v, 0));

/** A figure in whole units, for the list: "$727", "45". */
export const wholeFigure = (v: number, unit: HourUnit): string =>
  unit === "money" ? `$${Math.round(v).toLocaleString("en-US")}` : formatBigNumber(Math.round(v), 0);

/** A figure with its sign, in the given format: "+$727.00", "−$40.00". */
export const signedFigure = (v: number, fmt: (n: number) => string): string =>
  `${v > 0 ? "+" : v < 0 ? "−" : ""}${fmt(Math.abs(v))}`;

/** A change in whole percent with its sign ("+400%"); null without a base. */
export const pctVs = (now: number, base: number | null): string | null =>
  base ? `${now >= base ? "+" : "−"}${formatBigNumber(Math.abs(Math.round((now / base - 1) * 100)), 0)}%` : null;

/** +1 where more is bad (exceptions), −1 where less is (sales). */
export const badSign = (better: "more" | "less"): number => (better === "less" ? 1 : -1);

/** Each row's figures in the list's mode: as rung, or each hour as a share of that store's day and usual day. */
export const hourValues = (rows: HourCompareRow[], mode: HourCompareMode): HourValues[] => {
  if (mode === "totals") return rows.map((r) => ({ mine: r.mine, theirs: r.theirs, mineUsual: r.mineUsual, theirsUsual: r.theirsUsual }));
  const total = (f: (r: HourCompareRow) => number | null) => rows.reduce((t, r) => t + (f(r) ?? 0), 0);
  const mine = total((r) => r.mine);
  const theirs = total((r) => r.theirs);
  const mineUsual = total((r) => r.mineUsual);
  const theirsUsual = total((r) => r.theirsUsual);
  const pct = (v: number, of: number) => (of > 0 ? (v / of) * 100 : 0);
  return rows.map((r) => ({
    mine: pct(r.mine, mine),
    theirs: pct(r.theirs, theirs),
    mineUsual: r.mineUsual === null ? null : pct(r.mineUsual, mineUsual),
    theirsUsual: r.theirsUsual === null ? null : pct(r.theirsUsual, theirsUsual),
  }));
};

/**
 * An hour's tone: critical when the open store is on the bad side by a quarter of the bigger store's hour or more,
 * watch when on the bad side by less, healthy otherwise; none when neither store rang.
 */
export const hourTone = (v: HourValues, better: "more" | "less"): HourTone => {
  const big = Math.max(v.mine, v.theirs);
  if (big <= 0) return "none";
  const r = ((v.mine - v.theirs) * badSign(better)) / big;
  return r >= 0.25 ? "critical" : r > 0 ? "watch" : "healthy";
};

/** The hour the open store is furthest on the bad side, where the report opens; null with no hours. */
export const worstHour = (rows: HourCompareRow[], values: HourValues[], better: "more" | "less"): number | null => {
  let worst = -1;
  values.forEach((v, i) => {
    if (worst < 0 || (v.mine - v.theirs) * badSign(better) > (values[worst].mine - values[worst].theirs) * badSign(better)) worst = i;
  });
  return worst < 0 ? null : rows[worst].hour;
};

/** An hour as its span: "5 pm – 6 pm". */
export const hourRange = (h: number): string => {
  const at = (x: number) => `${x % 12 === 0 ? 12 : x % 12} ${x % 24 < 12 ? "am" : "pm"}`;
  return `${at(h)} – ${at((h + 1) % 24)}`;
};

/** A row's gap on the list, in whole units: "+$727". */
export const hourGapText = (v: HourValues, unit: HourUnit): string => signedFigure(v.mine - v.theirs, (n) => wholeFigure(n, unit));

/** The strip over the list, on the whole day: the gap, the hours on the wrong side, the widest hour, each store against its usual. */
export const hoursSummary = (rows: HourCompareRow[], words: HourWords): HourSummaryCell[] => {
  const { metricName, usualWord, better, unit, mineShort, theirsShort } = words;
  const sum = (f: (r: HourCompareRow) => number | null) => rows.reduce((t, r) => t + (f(r) ?? 0), 0);
  const mine = sum((r) => r.mine);
  const theirs = sum((r) => r.theirs);
  const values = hourValues(rows, "totals");
  const wrong = values.filter((v) => ["critical", "watch"].includes(hourTone(v, better))).length;
  const live = rows.filter((r) => r.mine || r.theirs).length;
  const worst = rows.find((r) => r.hour === worstHour(rows, values, better));
  const hasUsual = (f: (r: HourCompareRow) => number | null) => rows.some((r) => f(r) !== null);
  const mineUsual = hasUsual((r) => r.mineUsual) ? sum((r) => r.mineUsual) : null;
  const theirsUsual = hasUsual((r) => r.theirsUsual) ? sum((r) => r.theirsUsual) : null;
  return [
    { label: `${metricName} gap`, value: signedFigure(mine - theirs, (n) => fullFigure(n, unit)), sub: `${mineShort} against ${theirsShort}, the whole day` },
    {
      label: "Hours on the wrong side",
      value: `${wrong} of ${live}`,
      sub: `${better === "less" ? "more" : "less"} ${metricName.toLowerCase()} than ${theirsShort}`,
    },
    {
      label: "Widest hour",
      value: worst ? `${worst.label} | ${signedFigure(worst.mine - worst.theirs, (n) => wholeFigure(n, unit))}` : "—",
      sub: worst && mine > 0 ? `${Math.round((worst.mine / mine) * 100)}% of ${mineShort}'s day` : "",
    },
    { label: `Against ${usualWord}`, value: pctVs(mine, mineUsual) ?? "—", sub: `${theirsShort} ${pctVs(theirs, theirsUsual) ?? "—"}` },
  ];
};

/**
 * The three checks that make the case for the picked hour, each failed where the open store is on the bad side: the
 * gap, each store against its usual, and the hour's share of each store's day.
 */
export const hourGates = (row: HourCompareRow, share: HourValues, words: HourWords): CompareGate[] => {
  const { metricName, usualWord, better, unit, theirsShort } = words;
  const bad = badSign(better);
  const gap = row.mine - row.theirs;
  const mineVs = pctVs(row.mine, row.mineUsual);
  const theirsVs = pctVs(row.theirs, row.theirsUsual);
  const rang = row.mine > 0 || row.theirs > 0;
  return [
    {
      label: `${metricName} gap`,
      value: signedFigure(gap, (n) => fullFigure(n, unit)),
      state: !rang ? "skipped" : gap * bad > 0 ? "fail" : "pass",
    },
    mineVs === null || theirsVs === null || !row.mineUsual || !row.theirsUsual
      ? { label: `Against ${usualWord}`, value: `No ${usualWord} to set it against`, state: "skipped" }
      : {
          label: `Against ${usualWord}`,
          value: `${mineVs} vs ${theirsVs} at ${theirsShort}`,
          state: (row.mine / row.mineUsual - row.theirs / row.theirsUsual) * bad > 0 ? "fail" : "pass",
        },
    {
      label: "Share of the day",
      value: `${share.mine.toFixed(1)}% vs ${share.theirs.toFixed(1)}%`,
      state: !rang ? "skipped" : (share.mine - share.theirs) * bad > 0 ? "fail" : "pass",
    },
  ];
};

/** The picked hour's finding as the strip's bullets: its share of each store's day, and each store against its usual. */
export const hourFindings = (row: HourCompareRow, share: HourValues, words: HourWords): string[] => {
  const { metricName, usualWord, mineShort, theirsShort } = words;
  const lower = metricName.toLowerCase();
  const move = (now: number, base: number | null) => {
    const p = pctVs(now, base);
    return p === null ? `no ${usualWord}` : `${p.startsWith("−") ? "down" : "up"} ${p.slice(1)}`;
  };
  return [
    `This hour is ${share.mine.toFixed(1)}% of ${mineShort}'s ${lower} and ${share.theirs.toFixed(1)}% of ${theirsShort}'s.`,
    row.theirs === 0
      ? `${theirsShort} rang nothing in this hour.`
      : `${mineShort} is ${move(row.mine, row.mineUsual)} against ${usualWord}, ${theirsShort} ${move(row.theirs, row.theirsUsual)}.`,
  ];
};

/** A difference's colour on the list, by the page's sense of bad: red on the bad side, green on the good. */
export const gapInk = (diff: number, better: "more" | "less"): string =>
  diff === 0 ? "text-content" : diff * badSign(better) > 0 ? "text-delta_negative_text" : "text-delta_positive_text";

/** The line under an hour, as the Types list's: "Up 1,061% on its usual · 15 up 62%". */
export const hourLineSays = (row: HourCompareRow, words: HourWords): string => {
  if (row.mine === 0 && row.theirs === 0) return "Neither store rang";
  const move = (now: number, base: number | null) => {
    const p = pctVs(now, base);
    return p === null ? `no ${words.usualWord}` : `${p.startsWith("−") ? "down" : "up"} ${p.slice(1)}`;
  };
  const mine = pctVs(row.mine, row.mineUsual) === null ? `No ${words.usualWord} here` : `${move(row.mine, row.mineUsual).replace(/^./, (c) => c.toUpperCase())} on its ${words.usualWord}`;
  return `${mine} · ${words.theirsShort} ${move(row.theirs, row.theirsUsual)}`;
};
