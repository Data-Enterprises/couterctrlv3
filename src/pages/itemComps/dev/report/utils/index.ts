// Utils
import { amount, changeOf, wasLine } from "../../utils/format";
import {
  bothOf,
  changePct,
  changePts,
  marginOf,
  shareOfA,
  valueOf,
} from "../../utils/report";
import { WEEKS } from "../../utils/weeks";

// Interfaces
import type { Side } from "../../../../../components-dev/compare/interfaces";
import type { CompMetric, CompTab } from "../../../../../interfaces/itemComps";
import type {
  ByPeriod,
  Figure,
  LoadState,
  SideSums,
  WeekLoad,
} from "../../interfaces";

export const TABS: { key: CompTab; label: string }[] = [
  { key: "summary", label: "Summary" },
  { key: "movement", label: "Movement" },
  { key: "deals", label: "Deals" },
  { key: "baskets", label: "Baskets" },
  { key: "boughtWith", label: "Bought with" },
  { key: "vendors", label: "Vendors" },
];

/** A total and what it did, for one list or both. */
const totalFigure = (
  key: string,
  label: string,
  sums: ByPeriod<number>,
  state: ByPeriod<LoadState>,
  metric: CompMetric,
): Figure => ({
  key,
  label,
  value: sums.now === 0 ? "No sales" : amount(sums.now, metric),
  change: changeOf(state, changePct(sums.now, sums.prior), "%"),
  sub: wasLine(state, amount(sums.prior, metric)),
});

const each = (
  lists: ByPeriod<SideSums>,
  get: (s: SideSums) => number,
): ByPeriod<number> => ({
  now: get(lists.now),
  prior: get(lists.prior),
});

const pct = (v: number | null) => (v === null ? "—" : `${v.toFixed(1)}%`);

const shareFigure = (
  lists: ByPeriod<SideSums>,
  state: ByPeriod<LoadState>,
  metric: CompMetric,
  names: Record<Side, string>,
): Figure => {
  const now = shareOfA(lists.now, metric);
  const prior = shareOfA(lists.prior, metric);
  const only =
    valueOf(lists.now.A, metric) > 0
      ? `Only ${names.A}`
      : valueOf(lists.now.B, metric) > 0
        ? `Only ${names.B}`
        : "—";
  return {
    key: "share",
    label: `${names.A}'s share`,
    value: now === null ? only : pct(now),
    change: changeOf(state, changePts(now, prior), " pts"),
    sub: wasLine(state, pct(prior)),
  };
};

/** Each list's margin and its change. A deal's vendor funding isn't recorded, so a list sold mostly on deal can read below zero. */
const marginFigure = (
  { now: { A, B }, prior }: ByPeriod<SideSums>,
  state: ByPeriod<LoadState>,
  names: Record<Side, string>,
): Figure => {
  const sales = A.sales + B.sales;
  const costless =
    sales > 0 ? Math.round((1 - (A.costed + B.costed) / sales) * 100) : 0;
  const none = A.costed + B.costed <= 0;
  const changes = [
    changePts(marginOf(A), marginOf(prior.A)),
    changePts(marginOf(B), marginOf(prior.B)),
  ].map((change) => changeOf(state, change, " pts"));
  const compared = !none && changes.some((c) => c && c !== "loading");
  return {
    key: "margin",
    label: "Margin",
    value: none ? "—" : `${pct(marginOf(A))} | ${pct(marginOf(B))}`,
    changes: compared ? changes : undefined,
    sub: none
      ? "No recorded cost"
      : compared
        ? "vs prior"
        : wasLine(state, "—"),
    tip: none
      ? undefined
      : `${names.A} | ${names.B}, on recorded cost, before vendor funding${costless > 0 ? ` | No usable cost on ${costless}% of sales` : ""}`,
  };
};

/** The five figures: each list, A's share, both together, and margin. */
export const figuresOf = (
  lists: ByPeriod<SideSums>,
  { state }: WeekLoad,
  metric: CompMetric,
  names: Record<Side, string>,
): Figure[] => {
  const what = metric === "qty" ? "units" : "net sales";
  return [
    totalFigure(
      "A",
      `${names.A} ${what}`,
      each(lists, (s) => valueOf(s.A, metric)),
      state,
      metric,
    ),
    totalFigure(
      "B",
      `${names.B} ${what}`,
      each(lists, (s) => valueOf(s.B, metric)),
      state,
      metric,
    ),
    shareFigure(lists, state, metric, names),
    totalFigure(
      "both",
      "Both lists",
      each(lists, (s) => bothOf(s, metric)),
      state,
      metric,
    ),
    marginFigure(lists, state, names),
  ];
};

/** What the load has to say, and whether Retry would help. Null once everything is in. */
export const loadNote = ({
  state,
  held,
  total,
}: WeekLoad): { text: string; retry: boolean } | null => {
  if (state.now === "failed")
    return {
      text: `Some of the last ${WEEKS} weeks didn't load, so there are no totals yet.`,
      retry: true,
    };
  if (state.prior === "failed")
    return {
      text: `The prior ${WEEKS} weeks didn't load. Those figures are left out, not shown as zero.`,
      retry: true,
    };
  if (held === total) return null;
  const what =
    state.now === "loading"
      ? `the last ${WEEKS} weeks`
      : `the prior ${WEEKS} weeks`;
  return {
    text: `Loading ${what}: ${held} of ${total} weeks in`,
    retry: false,
  };
};
