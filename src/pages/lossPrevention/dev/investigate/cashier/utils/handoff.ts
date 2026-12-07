// Utils
import { boardRow, figure, figureHead, totalRow, windowLabel } from "../../utils/board";
import { DISCLAIMER, fileSafe } from "../../../utils/csv";
import { RECEIPT_HEAD, receiptCsvRows } from "../../utils/csv";
import { overridesOf, sumOf, trainingReceipts } from "../../utils/events";
import { BANDS, bandLabel, bandOf } from "../../utils/shares";
import { count, dayText, hoursText, many, noun, VERB } from "../../utils";

// Interfaces
import type { Board, BoardAction, Check, LpEvent, Slide } from "../../interfaces";
import type { CashierFacts } from "./facts";

/** An item on at least this many of their events goes to pricing. */
const PRICING_MIN = 3;

/**
 * Cashier Hand-off: a coaching conversation is the place to start. A list per owner (the points to talk through,
 * the windows to pull, an item to price-check, the lane to check, when to look again), each with its own export, and
 * the receipts that fit their usual pattern on no list. Nothing here says what they did or why.
 */
export const cashierHandoff = (f: CashierFacts, found: Check[], week: string): Board => {
  const { metric, type, name, windows } = f;
  const n = noun(type);
  // The type's own word on the pricing list, as the store's.
  const verb = VERB[type] ?? "rung";
  const verbHead = verb[0].toUpperCase() + verb.slice(1);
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
  // Their price overrides this week: normally a wrong shelf price or an out-of-date tag, so they go to pricing.
  const overrides = overridesOf(f.S.allWeek, trainingReceipts(f.S.allWeek), f.cashier).slice(0, 10);
  const priceRows = [
    ...pricing.map(([code, v]) => ({ code, label: v.label, voided: v.events.length, overridden: overrides.find((x) => x.code === code)?.lines ?? 0 })),
    ...overrides.filter((x) => !pricing.some(([code]) => code === x.code)).map((x) => ({ code: x.code, label: x.label, voided: 0, overridden: x.lines })),
  ];
  const lane = f.lanes[0];
  const othersOnLane = f.othersLanes.find((o) => o.key === lane?.key)?.share ?? 0;
  const laneStands = !!lane && lane.share - othersOnLane >= 10;
  const laneEvents = laneStands ? lane.events : [];

  const onList = new Set([...coachIds, ...footage.map((e) => e.saleId), ...pricingEvents.map((e) => e.saleId), ...laneEvents.map((e) => e.saleId)]);
  const noOne = f.own.filter((e) => !onList.has(e.saleId));
  const windowsText = windows.map((w) => `${dayText(w.day)} ${hoursText(w.from, w.to)}, lane ${w.lane}`).join("\n");
  const pointsText = points.map((p, i) => `${i + 1}. ${p.point} (${many(p.events.length, "receipt")})`).join("\n");

  const rows = [
    boardRow("coaching", "Coaching", points.length ? `${count(points.length)} ${points.length === 1 ? "point" : "points"} to talk through` : "nothing to talk through", "Their manager", points.length ? `${count(coaching.length)} rec.` : "", points.length ? "red" : "grey", false),
    boardRow("footage", "Footage", windows.length ? `${many(windows.length, "window")} to pull` : "no window stands out", "LP / Security", windows.length ? `${count(footage.length)} rec.` : "", windows.length ? "red" : "grey", false),
    boardRow("pricing", "Pricing", priceRows.length ? `${count(pricing.length)} ${verb} again and again, ${count(overrides.length)} overridden` : "nothing repeats or is overridden", "Pricing", priceRows.length ? `${many(priceRows.length, "item")}` : "", priceRows.length ? "amber" : "grey", false),
    boardRow("equipment", "Equipment", laneStands ? `${lane.label.toLowerCase()}: scanner and drawer` : "no lane stands out", "Equipment", laneStands ? `${count(laneEvents.length)} rec.` : "", laneStands ? "amber" : "grey", false),
    boardRow("followup", "Follow-up", "open this again in two weeks", "", "", "grey", false),
    boardRow("noone", "No one", "receipts that fit their usual pattern", "", `${count(noOne.length)} rec.`, "grey", false),
  ];

  const slides: Slide[] = [
    {
      key: "coaching",
      label: "Coaching",
      claim: points.length ? `${count(points.length)} ${points.length === 1 ? "point" : "points"} to talk through` : "Nothing to talk through",
      sub: "",
      blocks: points.length
        ? [
            {
              kind: "table",
              actions: [action("Copy the points", { copy: pointsText }), action("Export list", { csv: csv("coaching", coaching, points.map((p, i) => [`Point ${i + 1}`, p.point, p.events.length])) })],
              cols: "coaching",
              head: ["", "Receipts", figureHead(metric)],
              right: [1, 2],
              rows: [...points.map((p) => ({ cells: [{ t: p.point, b: true }, count(p.events.length), figure(sumOf(p.events, metric), metric)] })), totalRow(`${many(points.length, "point")}`, count(coaching.length), figure(sumOf(coaching, metric), metric))],
            },
          ]
        : [],
    },
    {
      key: "footage",
      label: "Footage",
      claim: windows.length ? `${many(windows.length, "window")} to review before the conversation` : "No window to pull",
      sub: "",
      blocks: windows.length
        ? [
            {
              kind: "table",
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
                totalRow(many(windows.length, "window"), "", "", count(footage.length), figure(sumOf(footage, metric), metric)),
              ],
            },
          ]
        : [],
    },
    {
      key: "pricing",
      label: "Pricing",
      claim: priceRows.length ? `${count(priceRows.length)} ${priceRows.length === 1 ? "item" : "items"} to price-check` : "Nothing repeats or is overridden",
      sub: priceRows.length ? `${count(pricing.length)} ${verb} again and again | ${count(overrides.length)} with price overrides` : "",
      blocks: priceRows.length
        ? [
            {
              kind: "table",
              actions: [
                action("Copy UPCs", { copy: priceRows.map((r) => r.code).join("\n") }),
                action("Export list", {
                  csv: { name: `${base}_pricing.csv`, head: ["Item", "UPC", verbHead, "Price overrides"], rows: [...priceRows.map((r) => [r.label, r.code, r.voided, r.overridden]), [DISCLAIMER]] },
                }),
              ],
              cols: "pricingCashier",
              head: ["Item", "UPC", verbHead, "Overrides"],
              right: [2, 3],
              rows: priceRows.map((r) => ({ cells: [{ t: r.label, b: true }, r.code, r.voided ? { t: count(r.voided), hot: true } : "\u2014", r.overridden ? { t: count(r.overridden), hot: true } : "\u2014"] })),
            },
          ]
        : [],
    },
    {
      key: "equipment",
      label: "Equipment",
      claim: laneStands ? `${lane.label} holds ${Math.round(lane.share)}% of their ${n}` : "No lane stands out",
      sub: "",
      blocks: laneStands
        ? [
            {
              kind: "table",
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
      sub: "Their weeks show on the Summary.",
      blocks: [],
    },
    {
      key: "noone",
      label: "No one",
      claim: `${many(noOne.length, "receipt")} ${noOne.length === 1 ? "fits" : "fit"} their usual pattern`,
      sub: "",
      blocks: [
        {
          kind: "table",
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
    fig: `${many(onList.size, "receipt")}`,
    figSub: `of their ${count(f.own.length)} are on someone’s list | ${count(noOne.length)} fit their usual pattern`,
    figHot: onList.size > 0,
    rowsTitle: "Who gets a list",
    rows,
    lower: [
      { key: "found", label: "What it found", claim: "", sub: "", blocks: [{ kind: "facts", rows: found.map((c) => ({ k: c.q.replace(/\?$/, ""), v: c.a })) }] },
    ],
    slides,
    defaultPick: rows.find((r) => r.mark !== "grey")?.key ?? "followup",
  };
};
