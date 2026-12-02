/** One hour of a store-against-store comparison: each store's figure, its usual (or last week), and its transactions. */
export interface HourCompareRow {
  hour: number;
  /** The short clock label the list shows: "5p". */
  label: string;
  mine: number;
  theirs: number;
  /** Null where a store has no usual week (or no last week) to set the hour against. */
  mineUsual: number | null;
  theirsUsual: number | null;
  mineTrans: number;
  theirsTrans: number;
}

/** An hour's figures in the list's mode: as rung, or as a share of each store's day. */
export interface HourValues {
  mine: number;
  theirs: number;
  mineUsual: number | null;
  theirsUsual: number | null;
}

/** What the hour list measures: each store's totals, or each hour as a share of that store's day. */
export type HourCompareMode = "totals" | "share";

/** How bad an hour's gap is, on the page's own sense of bad; none where neither store rang. */
export type HourTone = "critical" | "watch" | "healthy" | "none";

/** What the comparison counts in: dollars or a count. */
export type HourUnit = "money" | "count";

/** One line of the picked hour's breakdown (a type, a department). */
export interface HourBreakdownLine {
  name: string;
  mine: number;
  theirs: number;
}

/** The picked hour broken down, under its own title ("By type"). */
export interface HourBreakdown {
  title: string;
  lines: HourBreakdownLine[];
}

/** One figure of the strip over the hour list. */
export interface HourSummaryCell {
  label: string;
  value: string;
  sub: string;
}

/** What the page calls the things the view writes about: its metric, its baseline, and which way is bad. */
export interface HourWords {
  /** "Exceptions", "Net sales". */
  metricName: string;
  /** The picked hour's figure card title, where the page names it apart from the metric ("Amount"); else the metric. */
  measureName?: string;
  /** "usual", "last week". */
  usualWord: string;
  /** More is good (sales) or bad (exceptions). */
  better: "more" | "less";
  unit: HourUnit;
  mineShort: string;
  theirsShort: string;
}
