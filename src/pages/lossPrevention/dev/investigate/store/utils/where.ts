// Utils
import { boardRow, shareRow } from "../../utils/board";
import { sumOf } from "../../utils/events";
import { BANDS, bandLabel, bandOf, topTwo } from "../../utils/shares";
import { count, daysFrom, hourText, MIN_CASHIER_EVENTS, noun, pctOf, weekdayText } from "../../utils";

// Interfaces
import type { Board, BoardRow, Evidence, LpEvent, Slide } from "../../interfaces";
import type { StoreFacts } from "./facts";

/** A run of bands as one label: bands 4 to 6 read "6 pm – 8 pm on" style, joined. */
const runLabel = (from: number, to: number): string => {
  const f = BANDS[from][0];
  const t = BANDS[to - 1][1];
  return bandLabel([f, t]);
};

/** A run of bands in a sentence: "before 11 am", "from 6 pm on", "from 2 pm to 6 pm". */
const runPhrase = (from: number, to: number): string => {
  const f = BANDS[from][0];
  const t = BANDS[to - 1][1];
  return f === 0 ? `before ${hourText(t)}` : t === 24 ? `from ${hourText(f)} on` : `from ${hourText(f)} to ${hourText(t)}`;
};

/** A run of days as one label: "Fri and Sat", "Thu – Sat". */
const daysLabel = (days: string[]): string => (days.length === 1 ? days[0] : days.length === 2 ? `${days[0]} and ${days[1]}` : `${days[0]} – ${days[days.length - 1]}`);

/** A slice's share in each of the three weeks (the two before and this one), for "is it new?". */
const weeklyShare = (weeks: LpEvent[][], keep: (e: LpEvent) => boolean, metric: "amount" | "qty"): number[] =>
  weeks.map((w) => pctOf(sumOf(w.filter(keep), metric), sumOf(w, metric)));

/** The "before this week" bars for a slice at both stores; this week is red when the slice stands out. */
const weeksBlock = (f: StoreFacts, title: string, keepA: (e: LpEvent) => boolean, keepB: (e: LpEvent) => boolean, stands: boolean, note = ""): Evidence => {
  const wa = weeklyShare([f.usualA[0], f.usualA[1], f.A.week], keepA, f.metric);
  const wb = weeklyShare([f.usualB[0], f.usualB[1], f.B.week], keepB, f.metric);
  return {
    kind: "bars",
    title,
    key: [
      { label: f.A.short, tone: "mine" },
      { label: f.B.short, tone: "theirs" },
    ],
    firstHead: "Week",
    rows: ["2 weeks before", "The week before", "This week"].map((label, i) => shareRow(label, wa[i], wb[i], stands && i === 2)),
    note,
  };
};

/** "This week" bars of shares by slot at both stores. */
const nowBlock = (f: StoreFacts, title: string, firstHead: string, labels: string[], a: number[], b: number[], hot: (i: number) => boolean): Evidence => ({
  kind: "bars",
  title,
  key: [
    { label: f.A.short, tone: "mine" },
    { label: f.B.short, tone: "theirs" },
  ],
  firstHead,
  rows: labels.map((l, i) => shareRow(l, a[i], b[i], hot(i))),
});

/**
 * Store Where: the hours, lanes, days and cashiers the events gather in, each as this store's share against the
 * other store's, and whether it is new (the same slice's share the two weeks before). Cashiers is concentration only:
 * the other store's cashiers are never named, and each of this store's leads to their own investigation.
 */
export const storeWhere = (f: StoreFacts): Board => {
  const { A, B, type } = f;
  const n = noun(type);
  const bandLabels = BANDS.map((b) => bandLabel(b));
  const dayIsos = daysFrom(f.d.weekStart);
  const dayNames = dayIsos.map(weekdayText);

  // Hours.
  const hr = f.hoursRun;
  const inHours = (e: LpEvent) => !!hr && bandOf(e) >= hr.from && bandOf(e) < hr.to;
  const hoursEvents = A.week.filter(inHours);
  const hoursRow: BoardRow = hr
    ? boardRow("hours", "Hours", runLabel(hr.from, hr.to), `${Math.round(hr.mine)}% of ${n}, ${Math.round(hr.theirs)}% at ${B.short}`, `${count(hoursEvents.length)} ${n}`, "red", false)
    : boardRow("hours", "Hours", "no hours stand out", "", "", "grey", false);

  // Lanes: each store has its own, so the busiest lane is set against the other store's busiest.
  const laneA = f.lanesA[0];
  const laneB = f.lanesB[0];
  const lanesRow: BoardRow =
    f.laneStands && laneA
      ? boardRow("lanes", "Lanes", laneA.label, `${Math.round(laneA.share)}% of ${n}; ${B.short}’s busiest ${Math.round(laneB?.share ?? 0)}%`, `${count(laneA.events.length)} ${n}`, "red", false)
      : boardRow("lanes", "Lanes", "no lane stands out", "", "", "grey", false);

  // Days.
  const dr = f.daysRun;
  const runDays = dr ? dayNames.slice(dr.from, dr.to) : [];
  const inDays = (e: LpEvent) => runDays.includes(weekdayText(e.day));
  const dayEvents = A.week.filter(inDays);
  const daysRow: BoardRow = dr
    ? boardRow("days", "Days", daysLabel(runDays), `${Math.round(dr.mine)}% of ${n}, ${Math.round(dr.theirs)}% at ${B.short}`, `${count(dayEvents.length)} ${n}`, "red", false)
    : boardRow("days", "Days", "no days stand out", "", "", "grey", false);

  // Cashiers: concentration only.
  const two = f.cashiersA.slice(0, 2);
  const cashiersRow: BoardRow = f.concentrated
    ? boardRow("cashiers", "Cashiers", `2 of ${f.cashiersA.length}`, `${Math.round(f.topA.both)}% of ${n}; ${B.short}’s top two ${Math.round(f.topB.both)}%`, `${count(two.reduce((s, c) => s + c.events.length, 0))} ${n}`, "red", false)
    : f.cashiersA.length
      ? boardRow("cashiers", "Cashiers", `spread over ${f.cashiersA.length}`, `the top two ring ${Math.round(f.topA.both)}%`, "", "grey", false)
      : boardRow("cashiers", "Cashiers", "self-checkout lanes only", "", "", "grey", false);

  const rows = [hoursRow, lanesRow, daysRow, cashiersRow];

  // The claim names what stands out, in the order the rows run.
  const parts = [hr ? runPhrase(hr.from, hr.to) : "", f.laneStands && laneA ? `on ${laneA.label.toLowerCase()}` : "", dr ? `on ${daysLabel(runDays)}` : "", f.concentrated ? "on two cashiers’ shifts" : ""].filter(Boolean);
  const claim = parts.length
    ? `It gathers ${parts.length === 1 ? parts[0] : `${parts.slice(0, -1).join(", ")} and ${parts[parts.length - 1]}`}.`
    : "It is spread across the hours, lanes, days and staff.";
  const leadRow = rows.find((r) => r.mark !== "grey") ?? rows[0];

  const twoKeys = new Set(two.map((c) => c.key));
  const bTwoKeys = new Set(f.cashiersB.slice(0, 2).map((c) => c.key));
  const segs = (slices: typeof f.cashiersA, named: boolean) => {
    const t = topTwo(slices);
    return [
      { pct: t.first, label: `${named ? slices[0]?.label ?? "" : "Top cashier"} ${Math.round(t.first)}%`, tone: "lead" as const },
      { pct: t.second, label: `${named ? slices[1]?.label ?? "" : "Second"} ${Math.round(t.second)}%`, tone: "second" as const },
      { pct: Math.max(0, 100 - t.both), label: `${named ? `${Math.max(0, slices.length - 2)} others` : "Others"} ${Math.round(Math.max(0, 100 - t.both))}%`, tone: "rest" as const },
    ];
  };

  const slides: Slide[] = [
    {
      key: "hours",
      label: "Hours",
      claim: hr ? `${runLabel(hr.from, hr.to)} holds ${Math.round(hr.mine)}% of ${A.short}’s ${n}` : `No hours stand out at ${A.short}`,
      sub: hr ? `At ${B.short} the same hours hold ${Math.round(hr.theirs)}%.` : `Its ${n} sit across the day much as ${B.short}’s do.`,
      blocks: [
        nowBlock(f, `This week: share of ${n} by time of day`, "Time of day", bandLabels, f.bandsA, f.bandsB, (i) => !!hr && i >= hr.from && i < hr.to),
        ...(hr ? [weeksBlock(f, `Before this week: ${runLabel(hr.from, hr.to)}’s share`, inHours, (e) => bandOf(e) >= hr.from && bandOf(e) < hr.to, true)] : []),
      ],
    },
    {
      key: "lanes",
      label: "Lanes",
      claim: laneA ? `${laneA.label} holds ${Math.round(laneA.share)}% of ${A.short}’s ${n}` : `No lanes at ${A.short}`,
      sub: laneB ? `${B.short}’s busiest lane holds ${Math.round(laneB.share)}%.` : "",
      blocks: [
        {
          kind: "bars",
          title: `This week: share of ${n} by lane, busiest first`,
          key: [
            { label: A.short, tone: "mine" },
            { label: B.short, tone: "theirs" },
          ],
          firstHead: "Lane",
          rows: Array.from({ length: Math.max(f.lanesA.length, f.lanesB.length) }, (_v, i) => ({
            ...shareRow(f.lanesA[i]?.label ?? "—", f.lanesA[i]?.share ?? 0, f.lanesB[i]?.share ?? 0, i === 0 && f.laneStands),
            sub: f.lanesB[i] ? `${B.short}: ${f.lanesB[i].label.toLowerCase()}` : undefined,
          })),
        },
        ...(laneA ? [weeksBlock(f, `Before this week: the busiest lane’s share`, (e) => e.lane === laneA.key, (e) => !!laneB && e.lane === laneB.key, f.laneStands, `${laneA.label} at ${A.short}; ${laneB ? laneB.label.toLowerCase() : "its busiest lane"} at ${B.short}.`)] : []),
      ],
    },
    {
      key: "days",
      label: "Days",
      claim: dr ? `${daysLabel(runDays)} ${runDays.length === 1 ? "holds" : "hold"} ${Math.round(dr.mine)}% of ${A.short}’s ${n}` : `No days stand out at ${A.short}`,
      sub: dr ? `At ${B.short} the same ${runDays.length === 1 ? "day holds" : "days hold"} ${Math.round(dr.theirs)}%.` : "",
      blocks: [
        nowBlock(f, `This week: share of ${n} by day`, "Day", dayNames, f.daysA, f.daysB, (i) => !!dr && i >= dr.from && i < dr.to),
        ...(dr ? [weeksBlock(f, `Before this week: ${daysLabel(runDays)}’s share`, inDays, inDays, true)] : []),
      ],
    },
    {
      key: "cashiers",
      label: "Cashiers",
      claim: !f.cashiersA.length
        ? `${A.short}’s ${n} were all rung on self-checkout lanes`
        : f.concentrated
        ? `Two cashiers ring ${Math.round(f.topA.both)}% of ${A.short}’s ${n}` : `${A.short}’s ${n} are spread across its cashiers`,
      sub: `At ${B.short} the top two ring ${Math.round(f.topB.both)}%.`,
      blocks: [
        {
          kind: "share",
          title: `This week: who rang the ${n}`,
          stores: [
            { name: A.name, mine: true, segs: segs(f.cashiersA, true) },
            { name: B.name, mine: false, segs: segs(f.cashiersB, false) },
          ],
        },
        ...(two.length
          ? [weeksBlock(f, "Before this week: the top two’s share", (e) => twoKeys.has(e.cashier), (e) => bTwoKeys.has(e.cashier), f.concentrated, `${A.short}: ${two.map((c) => c.label).join(" and ")}; ${B.short}: its top two this week.`)]
          : []),
        ...(f.concentrated
          ? [
              {
                kind: "links" as const,
                title: `Next: ${A.short}’s two, each in their own investigation`,
                links: two
                  .filter((c) => c.events.length >= MIN_CASHIER_EVENTS)
                  .map((c) => ({ cashier: c.key, name: c.label, what: `${count(c.events.length)} ${n} | ${Math.round(c.share)}% of the store’s` })),
              },
            ]
          : []),
      ],
    },
  ];

  return {
    claim,
    fig: leadRow.mark === "grey" ? "Spread" : leadRow.detail,
    figSub:
      leadRow.key === "hours" && hr
        ? `${Math.round(hr.mine)}% of the ${n} in hours that hold ${Math.round(hr.theirs)}% at ${B.short}`
        : leadRow.key === "days" && dr
          ? `${Math.round(dr.mine)}% of the ${n}, against ${Math.round(dr.theirs)}% at ${B.short}`
          : leadRow.key === "cashiers"
            ? `${Math.round(f.topA.both)}% of the ${n} on two cashiers`
            : leadRow.key === "lanes" && laneA
              ? `${Math.round(laneA.share)}% of the ${n} on one lane`
              : `no slice of ${A.short}’s ${n} stands out from ${B.short}’s`,
    figHot: leadRow.mark !== "grey",
    rowsTitle: "Where it sits",
    rows,
    lower: [
      { key: "tod", label: "Time of day", claim: "", sub: "", blocks: [nowBlock(f, `Share of ${n}`, "Time of day", bandLabels, f.bandsA, f.bandsB, (i) => !!hr && i >= hr.from && i < hr.to)] },
      { key: "day", label: "By day", claim: "", sub: "", blocks: [nowBlock(f, `Share of ${n}`, "Day", dayNames, f.daysA, f.daysB, (i) => !!dr && i >= dr.from && i < dr.to)] },
    ],
    slides,
    defaultPick: leadRow.key,
  };
};
