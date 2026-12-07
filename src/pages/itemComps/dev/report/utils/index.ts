// Utils
import { amount, signed1 } from "../../utils/format";
import { bothOf, changePct, marginOf, shareOfA, valueOf } from "../../utils/report";

// Interfaces
import type { Side } from "../../../../../components-dev/compare/interfaces";
import type { CompMetric, CompTab } from "../../../../../interfaces/itemComps";
import type { ByPeriod, LoadState, SideSums, WeekLoad } from "../../interfaces";
import type { Figure, FigureTag } from "../interfaces";

export const TABS: { key: CompTab; label: string }[] = [
  { key: "movement", label: "Movement" },
  { key: "deals", label: "Deals" },
  { key: "baskets", label: "Baskets" },
  { key: "boughtWith", label: "Bought with" },
  { key: "vendors", label: "Vendors" },
];

/** "Prior $22,000 | LY $24,000", saying which is still loading or didn't load. */
const wasLine = (state: ByPeriod<LoadState>, prior: string, ly: string) => {
  if (state.prior === "loading" && state.ly === "loading") return "Prior and LY loading";
  const part = (name: string, s: LoadState, v: string) => `${name} ${s === "in" ? v : s === "loading" ? "loading" : "didn't load"}`;
  return `${part("Prior", state.prior, prior)} | ${part("LY", state.ly, ly)}`;
};

/** The changes for the periods that are in and have something to compare against. */
const tagsOf = (state: ByPeriod<LoadState>, prior: number | null, ly: number | null, unit: string): FigureTag[] =>
  [
    { name: "Prior", in: state.prior === "in", change: prior },
    { name: "LY", in: state.ly === "in", change: ly },
  ].flatMap((t) => (t.in && t.change !== null ? [{ text: `${t.name} ${signed1(t.change)}${unit}`, up: t.change >= 0 }] : []));

/** A total and what it did, for one list or both. */
const totalFigure = (key: string, label: string, sums: ByPeriod<number>, state: ByPeriod<LoadState>, metric: CompMetric): Figure => ({
  key,
  label,
  sub: wasLine(state, amount(sums.prior, metric), amount(sums.ly, metric)),
  value: sums.now === 0 ? "No sales" : amount(sums.now, metric),
  tags: tagsOf(state, changePct(sums.now, sums.prior), changePct(sums.now, sums.ly), "%"),
});

const each = (lists: ByPeriod<SideSums>, get: (s: SideSums) => number): ByPeriod<number> => ({
  now: get(lists.now),
  prior: get(lists.prior),
  ly: get(lists.ly),
});

const shareFigure = (lists: ByPeriod<SideSums>, state: ByPeriod<LoadState>, metric: CompMetric): Figure => {
  const now = shareOfA(lists.now, metric);
  const prior = shareOfA(lists.prior, metric);
  const ly = shareOfA(lists.ly, metric);
  const pct = (v: number | null) => (v === null ? "—" : `${v.toFixed(1)}%`);
  const only = valueOf(lists.now.A, metric) > 0 ? "Only A" : valueOf(lists.now.B, metric) > 0 ? "Only B" : "—";
  return {
    key: "share",
    label: "A's share",
    sub: wasLine(state, pct(prior), pct(ly)),
    value: now === null ? only : pct(now),
    tags: now === null ? [] : tagsOf(state, prior === null ? null : now - prior, ly === null ? null : now - ly, " pts"),
  };
};

const marginFigure = ({ A, B }: SideSums): Figure => {
  const pct = (v: number | null) => (v === null ? "—" : `${v.toFixed(1)}%`);
  const sales = A.sales + B.sales;
  const costless = sales > 0 ? Math.round((1 - (A.costed + B.costed) / sales) * 100) : 0;
  return {
    key: "margin",
    label: "Margin",
    sub: A.costed + B.costed <= 0 ? "No recorded cost" : costless > 0 ? `No cost on ${costless}% of sales` : "On recorded cost",
    value: A.costed + B.costed <= 0 ? "—" : `A ${pct(marginOf(A))} | B ${pct(marginOf(B))}`,
    tags: [],
  };
};

/** The five figures: each list, A's share, both together, and margin. */
export const figuresOf = (lists: ByPeriod<SideSums>, { state }: WeekLoad, metric: CompMetric, names: Record<Side, string>): Figure[] => {
  const what = metric === "qty" ? "units" : "net sales";
  return [
    totalFigure("A", `${names.A} ${what}`, each(lists, (s) => valueOf(s.A, metric)), state, metric),
    totalFigure("B", `${names.B} ${what}`, each(lists, (s) => valueOf(s.B, metric)), state, metric),
    shareFigure(lists, state, metric),
    totalFigure("both", "Both lists", each(lists, (s) => bothOf(s, metric)), state, metric),
    marginFigure(lists.now),
  ];
};

/** What the load has to say, and whether Retry would help. Null once everything is in. */
export const loadNote = ({ state, held, total }: WeekLoad, weeks: number): { text: string; retry: boolean } | null => {
  if (state.now === "failed") return { text: `Some of the last ${weeks} weeks didn't load, so there are no totals yet.`, retry: true };
  const failed = [state.prior === "failed" && `The prior ${weeks} weeks`, state.ly === "failed" && "Last year"].filter(Boolean);
  if (failed.length) return { text: `${failed.join(" and ")} didn't load. Those figures are left out, not shown as zero.`, retry: true };
  if (held === total) return null;
  const what = state.now === "loading" ? `the last ${weeks} weeks` : "the weeks before and last year";
  return { text: `Loading ${what}: ${held} of ${total} weeks in`, retry: false };
};
