// Utils
import { boardRow, figure, figureHead, totalRow, windowLabel } from "../../utils/board";
import { DISCLAIMER, RECEIPT_HEAD, receiptCsvRows } from "../../utils/csv";
import { sumOf } from "../../utils/events";
import { BANDS, bandLabel, bandOf } from "../../utils/shares";
import { count, dayText, fileSafe, hoursText, noun } from "../../utils";

// Interfaces
import type { Board, BoardAction, LpEvent, Slide } from "../../interfaces";
import type { CashierFacts } from "./facts";

/** An item on at least this many of their events goes to pricing. */
const PRICING_MIN = 3;

/**
 * Cashier Hand-off: a coaching conversation is the place to start. A list per owner (the points to talk through,
 * the windows to pull, an item to price-check, the lane to check, when to look again), each with its own export, and
 * the receipts that fit their usual pattern on no list. Nothing here says what they did or why.
 */
export const cashierHandoff = (f: CashierFacts, week: string): Board => {
  const { metric, type, name, windows } = f;
  const n = noun(type);
  const base = `${f.S.short}_${fileSafe(name)}_${fileSafe(type)}_${week}`;
  const csv = (list: string, events: LpEvent[], extra: (string | number)[][] = []) => ({ name: `${base}_${list}.csv`, head: RECEIPT_HEAD, rows: [...extra, ...receiptCsvRows(events, f.around), [DISCLAIMER]] });
  const action = (label: string, extra: Omit<BoardAction, "label">): BoardAction => ({ label, ...extra });

  // Coaching points: each a pattern with its receipts.
  const money = f.own.filter((e) => {
    const a = f.around.get(e.saleId);
    return !!a && (!!a.refundSame || !!a.refundSoon || !!a.paidOut);
  });
  const discounted = f.own.filter((e) => e.discounted || e.coupon);
  const lead = windows[0];
  const points = [
    money.length ? { point: `${n[0].toUpperCase()}${n.slice(1)} followed by money going out: the steps for a void and a refund`, events: money, usual: "—" } : null,
    discounted.length ? { point: `Discounts or coupons on ${n}: when a price can be changed`, events: discounted, usual: "—" } : null,
    lead ? { point: `${n[0].toUpperCase()}${n.slice(1)} in ${hoursText(lead.from, lead.to)} on lane ${lead.lane}: what happens on that shift`, events: lead.events, usual: "—" } : null,
  ].filter((p): p is { point: string; events: LpEvent[]; usual: string } => p !== null);
  const coachIds = new Set(points.flatMap((p) => p.events.map((e) => e.saleId)));
  const coaching = f.own.filter((e) => coachIds.has(e.saleId));

  const footage = [...new Map(windows.flatMap((w) => w.events).map((e) => [e.saleId, e])).values()];
  const itemsOf = new Map<string, { label: string; events: LpEvent[] }>();
  f.own.forEach((e) => e.items.forEach((i) => i.code && itemsOf.set(i.code, { label: i.label, events: [...(itemsOf.get(i.code)?.events ?? []), e] })));
  const pricing = [...itemsOf.entries()].filter(([, v]) => v.events.length >= PRICING_MIN).sort((a, b) => b[1].events.length - a[1].events.length).slice(0, 5);
  const pricingEvents = [...new Map(pricing.flatMap(([, v]) => v.events).map((e) => [e.saleId, e])).values()];
  const lane = f.lanes[0];
  const othersOnLane = f.othersLanes.find((o) => o.key === lane?.key)?.share ?? 0;
  const laneStands = !!lane && lane.share - othersOnLane >= 10;
  const laneEvents = laneStands ? lane.events : [];

  const onList = new Set([...coachIds, ...footage.map((e) => e.saleId), ...pricingEvents.map((e) => e.saleId), ...laneEvents.map((e) => e.saleId)]);
  const noOne = f.own.filter((e) => !onList.has(e.saleId));
  const windowsText = windows.map((w) => `${dayText(w.day)} ${hoursText(w.from, w.to)}, lane ${w.lane}`).join("\n");
  const pointsText = points.map((p, i) => `${i + 1}. ${p.point} (${p.events.length} receipts)`).join("\n");

  const rows = [
    boardRow("coaching", "Coaching", points.length ? `${count(points.length)} ${points.length === 1 ? "point" : "points"} to talk through` : "nothing to talk through", "Their manager", points.length ? `${count(coaching.length)} rec.` : "", points.length ? "red" : "grey", false),
    boardRow("footage", "Footage", windows.length ? `${count(windows.length)} windows to pull` : "no window stands out", "LP / Security", windows.length ? `${count(footage.length)} rec.` : "", windows.length ? "red" : "grey", false),
    boardRow("pricing", "Pricing", pricing.length ? pricing[0][1].label : "nothing repeats", "Pricing", pricing.length ? `${count(pricingEvents.length)} rec.` : "", pricing.length ? "amber" : "grey", false),
    boardRow("equipment", "Equipment", laneStands ? `${lane.label.toLowerCase()}: scanner and drawer` : "no lane stands out", "Equipment", laneStands ? `${count(laneEvents.length)} rec.` : "", laneStands ? "amber" : "grey", false),
    boardRow("followup", "Follow-up", "open this again in two weeks", "", "", "grey", false),
    boardRow("noone", "No one", "receipts that fit their usual pattern", "", `${count(noOne.length)} rec.`, "grey", false),
  ];

  const slides: Slide[] = [
    {
      key: "coaching",
      label: "Coaching",
      claim: points.length ? `${count(points.length)} ${points.length === 1 ? "point" : "points"} to talk through` : "Nothing to talk through",
      sub: "Patterns to talk about, each with its receipts. Nothing here says what they did or why.",
      blocks: points.length
        ? [
            {
              kind: "table",
              title: "Coaching points",
              actions: [action("Export list", { csv: csv("coaching", coaching, points.map((p, i) => [`Point ${i + 1}`, p.point, p.events.length])) }), action("Copy the points", { copy: pointsText })],
              cols: "coaching",
              head: ["", "Receipts", figureHead(metric)],
              right: [1, 2],
              rows: [...points.map((p) => ({ cells: [{ t: p.point, b: true }, count(p.events.length), figure(sumOf(p.events, metric), metric)] })), totalRow(`${count(points.length)} points`, count(coaching.length), figure(sumOf(coaching, metric), metric))],
              note: "Export list is a CSV of these points and their receipts, for the manager to take into the conversation.",
            },
          ]
        : [],
    },
    {
      key: "footage",
      label: "Footage",
      claim: windows.length ? `${count(windows.length)} windows to review before the conversation` : "No window to pull",
      sub: "Each is the lane, the day and the hours to pull.",
      blocks: windows.length
        ? [
            {
              kind: "table",
              title: "Windows to pull",
              actions: [action("Copy the windows", { copy: windowsText }), action("Export list", { csv: csv("footage", footage) }), action("Show in When", { go: "when" })],
              cols: "footage",
              head: ["When", "Lane", "Why", "Receipts", figureHead(metric)],
              right: [3, 4],
              rows: [
                ...windows.map((w) => {
                  const l = windowLabel(w);
                  const after = w.events.filter((e) => money.includes(e)).length;
                  return { cells: [{ t: `${l.label} ${hoursText(w.from, w.to)}`, b: true }, w.lane, after ? { t: `${count(after)} with money after`, tag: "red" as const } : `a stretch of ${n}`, count(w.events.length), figure(w.amount, metric)] };
                }),
                totalRow(`${count(windows.length)} windows`, "", "", count(footage.length), figure(sumOf(footage, metric), metric)),
              ],
              note: "Copy the windows gives the lane, day and times as plain text for whoever pulls the tape.",
            },
          ]
        : [],
    },
    {
      key: "pricing",
      label: "Pricing",
      claim: pricing.length ? `${count(pricing.length)} ${pricing.length === 1 ? "item" : "items"} to check` : "No item to check",
      sub: pricing.length ? `On ${PRICING_MIN} or more of their ${n}.` : "",
      blocks: pricing.length
        ? [
            {
              kind: "table",
              title: "Items to check",
              actions: [action("Copy UPCs", { copy: pricing.map(([code]) => code).join("\n") }), action("Export list", { csv: csv("pricing", pricingEvents) })],
              cols: "items",
              head: ["Item", "UPC", "Receipts", figureHead(metric)],
              right: [2, 3],
              rows: pricing.map(([code, v]) => ({ cells: [{ t: v.label, b: true }, code, count(v.events.length), figure(sumOf(v.events, metric), metric)] })),
            },
          ]
        : [],
    },
    {
      key: "equipment",
      label: "Equipment",
      claim: laneStands ? `${lane.label}, where their ${n} sit` : "No lane stands out",
      sub: laneStands ? "High on one lane only. Worth ruling out the lane before the conversation." : "",
      blocks: laneStands
        ? [
            {
              kind: "table",
              title: "Lane to check",
              actions: [action("Copy lane and dates", { copy: `${lane.label}, week of ${dayText(f.d.weekStart)}` }), action("Export list", { csv: csv("equipment", laneEvents) })],
              cols: "lanes",
              head: ["Lane", "Receipts", "Of theirs", "Others’ there"],
              right: [1, 2, 3],
              rows: [{ cells: [{ t: lane.label, b: true }, count(lane.events.length), { t: `${Math.round(lane.share)}%`, hot: true }, `${Math.round(othersOnLane)}%`] }],
            },
          ]
        : [],
    },
    {
      key: "followup",
      label: "Follow-up",
      claim: "Open this again in two weeks",
      sub: "Their weeks on the Summary will show the weeks since the conversation. Nothing is saved; the weeks simply appear.",
      blocks: [
        {
          kind: "facts",
          rows: [
            { k: "When", v: "after two full weeks have passed" },
            { k: "Look at", v: `their weeks on the Summary, and whether the patterns above stopped` },
            { k: "If it continues", v: "the next step is the manager’s and LP’s call, with this investigation and the new weeks" },
          ],
        },
      ],
    },
    {
      key: "noone",
      label: "No one",
      claim: `${count(noOne.length)} receipts fit their usual pattern`,
      sub: "Outside the windows and the points, with nothing after them. Left off every list, and shown here so nothing quietly drops out.",
      blocks: [
        {
          kind: "table",
          title: "Left off every list",
          actions: [action("Export list", { csv: csv("no-one", noOne) })],
          cols: "leftOff",
          head: ["When", "Receipts", figureHead(metric)],
          right: [1, 2],
          rows: [
            ...BANDS.map((b, i) => {
              const inBand = noOne.filter((e) => bandOf(e) === i);
              return { cells: [bandLabel(b), count(inBand.length), figure(sumOf(inBand, metric), metric)] };
            }).filter((r) => r.cells[1] !== "0"),
            totalRow("Left off every list", count(noOne.length), figure(sumOf(noOne, metric), metric)),
          ],
        },
      ],
    },
  ];

  return {
    claim: points.length ? "A coaching conversation is the place to start." : "Nothing here needs a conversation.",
    fig: `${count(onList.size)} receipts`,
    figSub: `of their ${count(f.own.length)} are on someone’s list | ${count(noOne.length)} fit their usual pattern`,
    figHot: onList.size > 0,
    rowsTitle: "Who gets a list",
    rows,
    lower: [
      {
        key: "could",
        label: "Could be any of these",
        claim: "",
        sub: "",
        blocks: [
          {
            kind: "facts",
            intro: "The data fits more than one reading. The conversation and the tape decide which.",
            rows: [
              { k: "Training gap", v: "not knowing the steps for a void or a refund looks like this" },
              { k: "Pricing", v: "an item ringing at the wrong price gets taken off and rung again" },
              { k: "Equipment", v: "high on one lane only could be its scanner or drawer" },
              { k: "Deliberate", v: "the data cannot rule it out or in; only the tape can" },
            ],
          },
        ],
      },
    ],
    slides,
    defaultPick: rows.find((r) => r.mark !== "grey")?.key ?? "followup",
  };
};
