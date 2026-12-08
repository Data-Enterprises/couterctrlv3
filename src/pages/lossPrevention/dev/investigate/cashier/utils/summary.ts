// Utils
import { boardRow, figure, figureRow } from "../../utils/board";
import { sumOf } from "../../utils/events";
import { bandLabel, BANDS, bandOf, slicesOf } from "../../utils/shares";
import { count, counted, daysFrom, many, MIN_CASHIER_EVENTS, money, noun, pct, weekdayText, weekLabel } from "../../utils";
import { REPEAT_MIN, type CashierFacts } from "./facts";

// Interfaces
import type { Board, Check, Evidence, LpEvent, Slide } from "../../interfaces";

/** Their figure against their usual has to be this much higher, and by this many events or dollars, to read as not normal for them. */
const NOT_NORMAL_PCT = 50;
const NOT_NORMAL_MIN = 5;
const NOT_NORMAL_DOLLARS = 50;
/** Times the store's middle cashier's count, and events over it, that read as far above their colleagues. */
const ABOVE_MIDDLE_TIMES = 3;
const ABOVE_MIDDLE_MIN = 5;

/** The days or bands holding the most of their events, most first; one with none is left out. */
const leadOf = <T,>(slots: T[], keep: (e: LpEvent, slot: T) => boolean, events: LpEvent[], metric: "amount" | "qty") =>
  slots
    .map((s) => ({ slot: s, events: events.filter((e) => keep(e, s)) }))
    .map((x) => ({ ...x, size: sumOf(x.events, metric) }))
    .filter((x) => x.events.length > 0)
    .sort((a, b) => b.size - a.size);

/** A day or time of day stands out when it is over one and a half times their usual for it. */
const overUsual = (now: number, usual: number): boolean => now > 0 && now > usual * 1.5;

/** A bar chart of their events in some slots, with their usual for each slot drawn as a tick; one well over its usual is red. */
export const ownBars = (f: CashierFacts, title: string, firstHead: string, labels: string[], now: number[], usual: number[], subs?: string[]): Evidence => ({
  kind: "bars",
  title,
  key: [
    { label: f.name, tone: "mine" },
    { label: "their usual", tone: "tick" },
  ],
  firstHead,
  rows: labels.map((l, i) => ({ ...figureRow(l, now[i], undefined, f.metric, overUsual(now[i], usual[i]), subs?.[i]), tick: usual[i] })),
});

/** Their events per weekday this week, and their usual per weekday from the two usual weeks. */
export const ownDays = (f: CashierFacts) => {
  const days = daysFrom(f.d.weekStart);
  const now = days.map((d) => sumOf(f.own.filter((e) => e.day === d), f.metric));
  const usual = days.map((d) => sumOf(f.ownUsual.filter((e) => weekdayText(e.day) === weekdayText(d)), f.metric) / 2);
  return { days, now, usual, labels: days.map(weekdayText), subs: days.map((d) => d.slice(5).replace("-", "/").replace(/^0/, "")) };
};

/** Their events per time-of-day band this week, and their usual per band. */
export const ownBands = (f: CashierFacts) => ({
  labels: BANDS.map((b) => bandLabel(b)),
  now: BANDS.map((_b, i) => sumOf(f.own.filter((e) => bandOf(e) === i), f.metric)),
  usual: BANDS.map((_b, i) => sumOf(f.ownUsual.filter((e) => bandOf(e) === i), f.metric) / 2),
});

/**
 * Cashier Summary: the innocent readings first (really hers, new or in training, enough to go on), then whether it is
 * normal for them, whether their share of the store's events grew, and whether money went out right after them; the
 * rows (money, days, hours, lane, items) each turn the right-hand card to their slide.
 */
export const cashierSummary = (f: CashierFacts): Board => {
  const { metric, type, name } = f;
  const n = noun(type);
  const nOwn = f.own.length;
  const change = f.usualSize > 0 ? ((f.size - f.usualSize) / f.usualSize) * 100 : null;
  const higher = change === null ? f.size > 0 : change >= NOT_NORMAL_PCT;
  const notNormal = higher && (nOwn - f.usualCount >= NOT_NORMAL_MIN || (metric === "amount" && f.size - f.usualSize >= NOT_NORMAL_DOLLARS));
  const against = `${figure(f.size, metric)} vs ${figure(f.usualSize, metric)} their usual`;
  const aboveMiddle = nOwn - f.middle >= ABOVE_MIDDLE_MIN && nOwn >= ABOVE_MIDDLE_TIMES * f.middle;
  const middleText = Number.isInteger(f.middle) ? count(f.middle) : f.middle.toFixed(1);
  const enough = nOwn >= MIN_CASHIER_EVENTS;
  const weeksWith = f.weeks.slice(0, -1).filter((w) => w.length > 0).length;

  const checks: Check[] = [
    { q: "Really theirs?", a: f.overlaps ? `Check | ${count(f.overlaps)} overlapping ${f.overlaps === 1 ? "login" : "logins"}` : "Yes | no overlapping logins", state: f.overlaps ? "look" : "clear", flag: "Check the logins" },
    {
      q: "New or in training?",
      a: f.training
        ? `Training | ${count(f.training)} training ${f.training === 1 ? "receipt" : "receipts"} this week`
        : `No training receipts | ${weeksWith ? `${n} in ${weeksWith} of the weeks before` : `no ${n} the weeks before`}`,
      state: f.training ? "look" : "clear",
      flag: "In training",
    },
    { q: "Enough to go on?", a: enough ? `Yes | ${count(nOwn)} ${n}` : `No | ${count(nOwn)} ${noun(type, nOwn)}`, state: enough ? "clear" : "look", flag: "Too few to go on" },
    {
      q: "Normal for them?",
      // Up, but by too little to say it of a person: the figures, and no flag.
      a: notNormal ? `No | ${against}` : higher ? `Too little to tell | ${against}` : change! <= -NOT_NORMAL_PCT ? `Yes | under their usual ${figure(f.usualSize, metric)}` : `Yes | near their usual ${figure(f.usualSize, metric)}`,
      state: notNormal ? "look" : "clear",
      flag: "Above their usual",
    },
    {
      q: "Against their colleagues?",
      a: `${f.rank === 1 ? "Most" : `${f.rank} of ${f.cashiers}`} | ${count(nOwn)} vs ${middleText} the middle cashier`,
      state: aboveMiddle ? "look" : "clear",
      flag: "Above their colleagues",
    },
    type === "Backup"
      ? { q: "Money?", a: "Can’t tell | no payment on a Backup", state: "clear" }
      : {
          q: type === "Refunded" ? "Money paid back?" : type === "No Sale" ? "Beside a void?" : "Money out near them?",
          a: !f.money.out.n
            ? "No"
            : type === "No Sale"
              ? `Yes | ${many(f.money.out.n, "time")}`
              : `Yes | ${type === "Refunded" ? `${count(f.money.out.n)} ${noun(type, f.money.out.n)}` : many(f.money.out.n, "time")}, ${money(f.money.out.amount)}`,
          state: f.money.out.n ? "look" : "clear",
          flag: type === "No Sale" ? "Beside a void" : type === "Refunded" ? "Money paid back" : "Money out near them",
        },
  ];

  const days = ownDays(f);
  const bands = ownBands(f);
  const dayLead = leadOf(days.days, (e, d) => e.day === d, f.own, metric).slice(0, 2);
  const bandLead = leadOf(BANDS.map((_b, i) => i), (e, i) => bandOf(e) === i, f.own, metric)[0];
  const lane = f.lanes[0];
  const items = slicesOf(f.own.flatMap((e) => e.items.map((i) => ({ ...e, items: [i], amount: i.amount }))), (e) => e.items[0].code || e.items[0].label, (e) => e.items[0].label, metric);
  const dayText = (iso: string) => weekdayText(iso);
  const daysSize = dayLead.reduce((s, x) => s + x.size, 0);
  const daysStand = days.days.some((d, i) => dayLead.some((x) => x.slot === d) && overUsual(days.now[i], days.usual[i]));
  const hoursStand = !!bandLead && overUsual(bands.now[bandLead.slot], bands.usual[bandLead.slot]);
  const itemStands = !!items[0] && items[0].events.length >= REPEAT_MIN;

  const rows = [
    boardRow("money", type === "No Sale" ? "Drawer" : "Money", type === "Refunded" ? "paid back" : type === "No Sale" ? "beside a void" : "right after them", f.money.out.n ? many(f.money.out.n, "time") : "none", f.money.out.n && type !== "No Sale" ? money(f.money.out.amount) : "", f.money.out.n ? "red" : "grey"),
    boardRow("days", "Days", dayLead.map((x) => dayText(x.slot)).join(" and ") || "—", `${pct(daysSize, f.size)} of their ${n}`, figure(daysSize, metric), daysStand ? "red" : "grey"),
    boardRow("hours", "Hours", bandLead ? bandLabel(BANDS[bandLead.slot]) : "—", bandLead ? `${pct(bandLead.size, f.size)} of their ${n}` : "", bandLead ? figure(bandLead.size, metric) : "", hoursStand ? "red" : "grey"),
    boardRow("lane", "Lane", lane?.label ?? "—", lane ? `${Math.round(lane.share)}% of their ${n}` : "", lane ? counted(lane.events.length, type) : "", f.laneStands ? "red" : "grey", false),
    boardRow("items", "Items", items[0]?.label ?? "—", items[0] ? counted(items[0].events.length, type) : "", items[0] ? figure(items[0].size, metric) : "", itemStands ? "amber" : "grey"),
  ];

  const slides: Slide[] = [
    { key: "money", label: type === "No Sale" ? "Drawer" : "Money", claim: f.money.claim.replace(/^(\w)/, (c) => c.toUpperCase()), sub: f.money.sub, blocks: f.money.blocks },
    {
      key: "days",
      label: "Days",
      claim: dayLead.length ? `${dayLead.map((x) => dayText(x.slot)).join(" and ")} ${dayLead.length === 1 ? "holds" : "hold"} ${pct(daysSize, f.size)} of their ${n}` : `No ${n} of theirs this week`,
      sub: "",
      blocks: [ownBars(f, `Their ${n} each day`, "Day", days.labels, days.now, days.usual, days.subs)],
    },
    {
      key: "hours",
      label: "Hours",
      claim: bandLead ? `${bandLabel(BANDS[bandLead.slot])} holds ${pct(bandLead.size, f.size)} of their ${n}` : `Their ${n} carry no times`,
      sub: "",
      blocks: [ownBars(f, `Their ${n} by time of day`, "Time of day", bands.labels, bands.now, bands.usual)],
    },
    {
      key: "lane",
      label: "Lane",
      claim: lane ? `${lane.label} holds ${Math.round(lane.share)}% of their ${n}` : `No lane for their ${n}`,
      sub: `The store’s other cashiers ring ${pct(f.others.filter((e) => e.lane === lane?.key).length, f.others.length)} of theirs there.`,
      blocks: [
        {
          kind: "bars",
          title: `Share of ${n} by lane`,
          key: [
            { label: name, tone: "mine" },
            { label: "the store’s other cashiers", tone: "theirs" },
          ],
          firstHead: "Lane",
          rows: f.lanes.slice(0, 6).map((l, i) => {
            const theirs = f.othersLanes.find((o) => o.key === l.key)?.share ?? 0;
            return { label: l.label, a: l.share, b: theirs, aText: `${Math.round(l.share)}%`, bText: `${Math.round(theirs)}%`, hot: i === 0 && f.laneStands };
          }),
        },
      ],
    },
    {
      key: "items",
      label: "Items",
      claim: items[0] ? `${items[0].label} is on ${count(items[0].events.length)} of their ${n}` : `No items on their ${n}`,
      sub: "",
      blocks: [
        {
          kind: "table",
          cols: "threeCol",
          head: ["Item", n[0].toUpperCase() + n.slice(1), metric === "qty" ? "Count" : "Rung"],
          right: [1, 2],
          rows: items.slice(0, 6).map((it, i) => ({ cells: [{ t: it.label, b: i === 0 }, count(it.events.length), { t: figure(it.size, metric), hot: i === 0 && itemStands }] })),
        },
      ],
    },
  ];

  return {
    claim: notNormal
      ? aboveMiddle
        ? `${name}’s ${n} are well above their own usual and the store’s middle cashier.`
        : `${name}’s ${n} are above their own usual this week${enough ? "" : `, on only ${counted(nOwn, type)}`}.`
      : higher
        ? `${name} rang ${counted(nOwn, type)} this week, too little to set against their usual.`
        : `${name}’s ${n} are ${change! <= -NOT_NORMAL_PCT ? "under" : "near"} their own usual this week.`,
    fig: figure(f.size, metric),
    figSub: `this week | their usual ${figure(f.usualSize, metric)} | ${Math.round(f.share)}% of the store’s ${n} | the middle cashier rang ${middleText}`,
    figHot: notNormal,
    checks,
    rowsTitle: "Where it shows",
    rows,
    lower: [
      {
        key: "weeks",
        label: f.haveHistory ? "Their last 8 weeks" : "Their last 3 weeks",
        claim: "",
        sub: "",
        blocks: [
          {
            kind: "bars",
            title: `Their ${n} each week`,
            key: [
              { label: name, tone: "mine" },
              { label: "their usual", tone: "tick" },
            ],
            firstHead: "Week of",
            rows: f.weeks
              .map((w, i) => {
                const now = i === f.weeks.length - 1;
                return { ...figureRow(weekLabel(f.starts[i]), sumOf(w, metric), undefined, metric, now && notNormal, now ? "this week" : undefined), tick: f.usualSize };
              })
              .slice(f.haveHistory ? 0 : f.weeks.length - 3),
          },
        ],
      },
    ],
    slides,
    defaultPick: rows.find((r) => r.mark !== "grey")?.key ?? "days",
  };
};
