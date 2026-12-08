// Utils
import { boardRow, figureRow, signed } from "../../utils/board";
import { sumOf } from "../../utils/events";
import { count, daysFrom, MIN_EVENTS, money, NEW_PCT, noun, pct, weekLabel } from "../../utils";

// Interfaces
import type { Board, Check } from "../../interfaces";
import type { StoreFacts } from "./facts";

/** What the Summary needs from outside the lines: the Types figure for the store, and both stores' rates on sales. */
export interface SummaryInputs {
  /** The Types tab's figure for this store and type, to check the lines agree; null when it is not known. */
  reported: number | null;
  /** The same figure from the lines as they were read, before training and day-opening No Sales are left out. */
  read: number;
  rateMine: number | null;
  rateTheirs: number | null;
  /** How a rate reads: "1.18%" or "4.2 per 1k". */
  rateText: (r: number | null) => string;
  rateLabel: string;
}

/**
 * Store Summary: does the gap hold, is it more than a busier store, is it new, is there enough to go on, is the
 * data clean, is it more often or bigger, and is it spread or concentrated; then how the gap splits, the weeks, and
 * whether it moves money.
 */
export const storeSummary = (f: StoreFacts, inp: SummaryInputs): Board => {
  const { A, B, metric, type } = f;
  const n = noun(type);
  const holds = inp.reported === null ? undefined : Math.abs(inp.read - inp.reported) <= Math.max(1, Math.abs(inp.reported) * 0.01) ? "holds" : "doesnt";
  const busier = inp.rateMine !== null && inp.rateTheirs !== null ? inp.rateMine <= inp.rateTheirs : null;
  const change = f.usualSizeA > 0 ? ((f.sizeA - f.usualSizeA) / f.usualSizeA) * 100 : null;
  const isNew = change !== null && change >= NEW_PCT;
  const cashiers = f.cashiersA.length;
  const enough = f.nA >= MIN_EVENTS;
  // Self-checkout stations are lanes, not cashiers; a type rung only there is counted by lane.
  const who = cashiers ? `${cashiers} ${cashiers === 1 ? "cashier" : "cashiers"}` : `${f.lanesA.length} ${f.lanesA.length === 1 ? "lane" : "lanes"}`;
  const lead = metric === "qty" || Math.abs(f.more) >= Math.abs(f.bigger) ? "more" : "bigger";

  const checks: Check[] = [
    busier === null
      ? { q: "Just a busier store?", a: "Can’t tell | no sales to measure against", state: "clear" }
      : {
          q: "Just a busier store?",
          a: `${busier ? "Yes" : "No"} | ${inp.rateText(inp.rateMine)} vs ${inp.rateText(inp.rateTheirs)} ${inp.rateLabel}`,
          state: busier ? "clear" : "look",
        },
    {
      q: "New, or standing?",
      a: change === null ? "Can’t tell | nothing the two weeks before" : isNew ? `New | up ${Math.round(change)}% on its usual` : `Standing | ${change < 0 ? "below" : "near"} its usual`,
      state: isNew ? "look" : "clear",
    },
    {
      q: "Enough to go on?",
      a: `${enough ? "Yes" : "No"} | ${count(f.nA)} ${noun(type, f.nA)}, ${who}`,
      state: enough ? "clear" : "look",
    },
    {
      q: "Data clean?",
      a: f.overlaps
        ? `Check | ${count(f.overlaps)} overlapping ${f.overlaps === 1 ? "login" : "logins"}`
        : `Yes | no overlapping logins${A.training ? `; ${count(A.training)} training ${A.training === 1 ? "receipt" : "receipts"} left out` : ""}`,
      state: f.overlaps ? "look" : "clear",
    },
    {
      q: "More often, or bigger?",
      a:
        f.gap <= 0
          ? "Neither | no more than the other store"
          : lead === "more"
            ? `More often | ${count(f.nA)} vs ${count(f.nB)}`
            : `Bigger | ${money(f.avgA)} vs ${money(f.avgB)} each`,
      state: f.gap > 0 ? "look" : "clear",
    },
    {
      q: "Spread, or concentrated?",
      a: f.concentrated ? `Concentrated | 2 cashiers ring ${Math.round(f.topA.both)}%` : `Spread | the top two ring ${Math.round(f.topA.both)}%`,
      state: f.concentrated ? "look" : "clear",
    },
  ];

  const claim =
    f.gap <= 0
      ? `${A.short} rang no more ${n} than ${B.short} this week.`
      : busier === false
        ? `${A.short} rang more ${n} than ${B.short}, and it is not just a busier store.`
        : busier === true
          ? `${A.short} rang more ${n} than ${B.short}, in line with its bigger sales.`
          : `${A.short} rang more ${n} than ${B.short} this week.`;

  // The side that carries the gap is red, the other amber; one that is no more than the other store's is grey.
  const markOf = (key: "more" | "bigger", by: number) => (by <= 0 ? "grey" : lead === key ? "red" : "amber");
  const rows =
    metric === "qty"
      ? [boardRow("more", `More ${n}`, `${count(f.nA)} against ${count(f.nB)}`, "all of it", signed(f.gap, metric), markOf("more", f.gap))]
      : [
          boardRow("bigger", `Bigger ${n}`, `${money(f.avgA)} against ${money(f.avgB)} each`, f.gap > 0 ? `${pct(Math.max(0, f.bigger), f.gap)} of it` : "", signed(f.bigger, metric), markOf("bigger", f.bigger)),
          boardRow("more", `More ${n}`, `${count(f.nA)} against ${count(f.nB)}`, f.gap > 0 ? `${pct(Math.max(0, f.more), f.gap)} of it` : "", signed(f.more, metric), markOf("more", f.more)),
        ].sort((a) => (a.key === lead ? -1 : 1));

  // The weeks: the two before and this one, at both stores.
  const weekStarts = [daysFrom(f.d.usualStart, 8)[0], daysFrom(f.d.usualStart, 8)[7], f.d.weekStart];
  const weeksTitle = `${n[0].toUpperCase()}${n.slice(1)} each week`;
  const mineWeeks = [sumOf(f.usualA[0], metric), sumOf(f.usualA[1], metric), f.sizeA];
  const theirsWeeks = [sumOf(f.usualB[0], metric), sumOf(f.usualB[1], metric), f.sizeB];
  const weekRows = (withTheirs: boolean) =>
    weekStarts.map((s, i) => ({
      ...figureRow(weekLabel(s), mineWeeks[i], withTheirs ? theirsWeeks[i] : undefined, metric, i === 2 && (withTheirs ? f.gap > 0 : isNew), i === 2 ? "this week" : undefined),
      tick: withTheirs ? undefined : f.usualSizeA,
    }));

  // Size bands, for the Bigger row's slide.
  const bands: [string, number, number][] = [
    ["Under $5", 0, 5],
    ["$5 – $20", 5, 20],
    ["$20 – $50", 20, 50],
    ["$50 and over", 50, Infinity],
  ];
  const bandShare = (events: typeof A.week, lo: number, hi: number) =>
    events.length ? (events.filter((e) => e.amount >= lo && e.amount < hi).length / events.length) * 100 : 0;

  return {
    verdict: holds,
    claim,
    fig: signed(f.gap, metric),
    figSub: `${f.gap >= 0 ? "more" : "less"} than ${B.short} this week`,
    figHot: f.gap > 0,
    checks,
    rowsTitle: "How the gap splits",
    rows,
    lower: [
      { key: "itself", label: "Against itself", claim: "", sub: "", blocks: [{ kind: "bars", title: weeksTitle, key: [{ label: A.short, tone: "mine" }, { label: "its usual", tone: "tick" }], firstHead: "Week of", rows: weekRows(false) }] },
      {
        key: "theirs",
        label: `Against ${B.short}`,
        claim: "",
        sub: "",
        blocks: [{ kind: "bars", title: weeksTitle, key: [{ label: A.short, tone: "mine" }, { label: B.short, tone: "theirs" }], firstHead: "Week of", rows: weekRows(true) }],
      },
    ],
    slides: [
      { key: "money", label: type === "No Sale" ? "The drawer" : "Does it move money?", claim: f.money.claim, sub: f.money.sub, blocks: f.money.blocks },
      ...(metric === "amount"
        ? [
            {
              key: "bigger",
              label: "Sizes",
              claim: `${A.short}’s ${n} average ${money(f.avgA)}, against ${money(f.avgB)} at ${B.short}`,
              sub: "",
              blocks: [
                {
                  kind: "bars" as const,
                  title: `Share of ${n} by size`,
                  key: [
                    { label: A.short, tone: "mine" as const },
                    { label: B.short, tone: "theirs" as const },
                  ],
                  firstHead: "Size",
                  rows: bands.map(([label, lo, hi]) => {
                    const a = bandShare(A.week, lo, hi);
                    const b = bandShare(B.week, lo, hi);
                    return { label, a, b, aText: `${Math.round(a)}%`, bText: `${Math.round(b)}%`, hot: a - b >= 5 };
                  }),
                },
              ],
            },
          ]
        : []),
      {
        key: "more",
        label: "Counts",
        claim: `${count(f.nA)} ${noun(type, f.nA)} at ${A.short}, ${count(f.nB)} at ${B.short}`,
        sub: "",
        blocks: [
          {
            kind: "bars",
            title: `${n[0].toUpperCase()}${n.slice(1)} each day`,
            key: [
              { label: A.short, tone: "mine" },
              { label: B.short, tone: "theirs" },
            ],
            firstHead: "Day",
            rows: daysFrom(f.d.weekStart).map((day) => {
              const a = A.week.filter((e) => e.day === day).length;
              const b = B.week.filter((e) => e.day === day).length;
              const [y, m, dd] = day.split("-").map(Number);
              return { label: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][new Date(y, m - 1, dd).getDay()], sub: `${m}/${dd}`, a, b, aText: count(a), bText: count(b), hot: a > b * 1.5 && a - b >= 3 };
            }),
          },
        ],
      },
    ],
    defaultPick: lead,
    defaultSlide: "money",
  };
};
