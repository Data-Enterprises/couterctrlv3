// Utils
import { boardRow, figure, totalRow, windowLabel } from "../../utils/board";
import { DISCLAIMER, RECEIPT_HEAD, receiptCsvRows } from "../../utils/csv";
import { sumOf } from "../../utils/events";
import { BANDS, bandLabel, bandOf } from "../../utils/shares";
import { count, dayText, fileSafe, hoursText, MIN_CASHIER_EVENTS, noun, pct } from "../../utils";

// Interfaces
import type { Board, BoardAction, Check, LpEvent, Slide, TableRow } from "../../interfaces";
import type { StoreFacts } from "./facts";

/** An item voided on at least this many receipts, and at least twice as often as at the other store, goes to pricing. */
const PRICING_MIN = 4;

/** The four things the data could also be, on every hand-off. */
const COULD_ALSO_BE = [
  { k: "Training", v: "a new or unsure cashier rings more corrections" },
  { k: "Pricing", v: "an item ringing at the wrong price gets voided and rung again" },
  { k: "Equipment", v: "a scanner or drawer that misbehaves on one lane" },
  { k: "Busy shifts", v: "more customers at once means more mistakes put right" },
];

/**
 * Store Hand-off: every trend has someone who can look into it. A list per owner (footage, the cashier
 * investigations to open, pricing, equipment, the store manager), each with its own export, and the receipts that fit
 * the store's usual pattern left on no list but shown so nothing quietly drops out.
 */
export const storeHandoff = (f: StoreFacts, found: Check[], week: string): Board => {
  const { A, B, metric, type, windows } = f;
  const n = noun(type);
  const base = `${A.short}_${fileSafe(type)}_${week}`;
  const csv = (list: string, events: LpEvent[]) => ({ name: `${base}_${list}.csv`, head: RECEIPT_HEAD, rows: [...receiptCsvRows(events, f.aroundA), [DISCLAIMER]] });

  // Footage: the windows, then money that went out right after an event.
  const sequences = A.week.filter((e) => {
    const a = f.aroundA.get(e.saleId);
    return !!a && (!!a.refundSame || !!a.refundSoon || !!a.paidOut);
  });
  const footageIds = new Set([...windows.flatMap((w) => w.events.map((e) => e.saleId)), ...sequences.map((e) => e.saleId)]);
  const footage = A.week.filter((e) => footageIds.has(e.saleId));

  // Cashiers: the two the events concentrate on, only where they do.
  const two = f.concentrated ? f.cashiersA.slice(0, 2).filter((c) => c.events.length >= MIN_CASHIER_EVENTS) : [];
  const cashierEvents = two.flatMap((c) => c.events);

  // Pricing: items voided again and again here, far more than at the other store.
  const codesOf = (events: LpEvent[]) => {
    const m = new Map<string, { label: string; events: LpEvent[] }>();
    events.forEach((e) => e.items.forEach((i) => i.code && m.set(i.code, { label: i.label, events: [...(m.get(i.code)?.events ?? []), e] })));
    return m;
  };
  const codesB = codesOf(B.week);
  const pricing = [...codesOf(A.week).entries()]
    .filter(([code, v]) => v.events.length >= PRICING_MIN && v.events.length >= 2 * (codesB.get(code)?.events.length ?? 0))
    .sort((a, b) => b[1].events.length - a[1].events.length)
    .slice(0, 8);
  const pricingEvents = [...new Map(pricing.flatMap(([, v]) => v.events).map((e) => [e.saleId, e])).values()];

  // Equipment: the lane that stands out.
  const lane = f.laneStands ? f.lanesA[0] : null;
  const laneEvents = lane ? lane.events : [];

  const onList = new Set([...footageIds, ...cashierEvents.map((e) => e.saleId), ...pricingEvents.map((e) => e.saleId), ...laneEvents.map((e) => e.saleId)]);
  const noOne = A.week.filter((e) => !onList.has(e.saleId));
  const storeWide = f.gap > 0 && !f.concentrated && !f.laneStands && !f.hoursRun;

  const rows = [
    boardRow("footage", "Footage", windows.length ? `${count(windows.length)} windows and ${count(sequences.length)} sequences to pull` : `${count(sequences.length)} sequences to pull`, "LP", `${count(footage.length)} rec.`, footage.length ? "red" : "grey", false),
    boardRow("cashiers", "Cashiers", two.length ? `${count(two.length)} cashier ${two.length === 1 ? "investigation" : "investigations"} to open` : "no concentration on anyone", "LP / Security", two.length ? `${count(cashierEvents.length)} rec.` : "", two.length ? "red" : "grey", false),
    boardRow("pricing", "Pricing", pricing.length ? `${count(pricing.length)} ${pricing.length === 1 ? "item" : "items"} rung again and again` : "nothing repeats", "Pricing", pricing.length ? `${count(pricingEvents.length)} rec.` : "", pricing.length ? "amber" : "grey", false),
    boardRow("equipment", "Equipment", lane ? `${lane.label.toLowerCase()}: scanner and drawer` : "no lane stands out", "Equipment", lane ? `${count(laneEvents.length)} rec.` : "", lane ? "amber" : "grey", false),
    boardRow("manager", "Store manager", storeWide ? "a store-wide rise to talk through" : "nothing store-wide this week", "", "", storeWide ? "amber" : "grey", false),
    boardRow("noone", "No one", "receipts that fit the usual pattern", "", `${count(noOne.length)} rec.`, "grey", false),
  ];

  const footageRows: TableRow[] = [
    ...windows.map((w) => {
      const l = windowLabel(w);
      return { cells: [{ t: `${l.label} ${hoursText(w.from, w.to)}`, b: true }, w.lane, `a stretch of ${n}`, count(w.events.length), figure(w.amount, metric)] };
    }),
    ...sequences
      .filter((e) => !windows.some((w) => w.events.includes(e)))
      .slice(0, 6)
      .map((e) => {
        const a = f.aroundA.get(e.saleId)!;
        const why = a.refundSame ? "refund on the same receipt" : a.refundSoon ? `refund ${a.refundSoon.clock ? `at ${a.refundSoon.clock}` : "soon after"}` : "paid out soon after";
        return { cells: [{ t: `${dayText(e.day)} ${e.clock}`, b: true }, e.lane, { t: why, tag: "red" as const }, "1", figure(e.amount, metric)] };
      }),
    totalRow(`${count(windows.length)} windows`, "", "", count(footage.length), figure(sumOf(footage, metric), metric)),
  ];
  const windowsText = windows.map((w) => `${dayText(w.day)} ${hoursText(w.from, w.to)}, lane ${w.lane}`).join("\n");

  const action = (label: string, extra: Omit<BoardAction, "label">): BoardAction => ({ label, ...extra });
  const slides: Slide[] = [
    {
      key: "footage",
      label: "Footage",
      claim: footage.length ? `${count(windows.length)} windows and ${count(sequences.length)} sequences to pull on tape` : "Nothing to pull on tape",
      sub: "Each window is a lane, a day and the hours to watch. A sequence is money going out right after one of the events.",
      blocks: [
        {
          kind: "table",
          actions: [action("Copy the windows", { copy: windowsText }), action("Export list", { csv: csv("footage", footage) }), action("Show in Receipts", { go: "receipts" })],
          cols: "footage",
          head: ["When", "Lane", "Why", "Receipts", metric === "qty" ? "Count" : "Rung"],
          right: [3, 4],
          rows: footageRows,
          note: "Copy the windows gives the lane, day and times as plain text for whoever pulls the tape.",
        },
      ],
    },
    {
      key: "cashiers",
      label: "Cashiers",
      claim: two.length ? `${count(two.length)} cashier ${two.length === 1 ? "investigation" : "investigations"} to open` : "No cashier investigation to open",
      sub: two.length
        ? `Their shifts hold most of the store’s ${n}. This list says where the store’s ${n} sit; what each cashier’s pattern means is for their own investigation.`
        : `The store’s ${n} are spread across its cashiers.`,
      blocks: two.length
        ? [
            {
              kind: "table",
              actions: [
                action("Export list", {
                  csv: {
                    name: `${base}_cashiers.csv`,
                    head: ["Cashier", n, "Share of the store's", "Week"],
                    rows: [...two.map((c) => [c.label, c.events.length, `${Math.round(c.share)}%`, week]), [DISCLAIMER]],
                  },
                }),
              ],
              cols: "cashiers",
              head: ["Cashier", n[0].toUpperCase() + n.slice(1), "Of the store’s", "Usual share", ""],
              right: [1, 2, 3],
              rows: [
                ...two.map((c) => {
                  const usualShare = pct(sumOf(A.usual.filter((e) => e.cashier === c.key), metric), sumOf(A.usual, metric));
                  return { cells: [{ t: c.label, b: true }, count(c.events.length), { t: `${Math.round(c.share)}%`, hot: true }, usualShare, { t: "Open investigation ›", tag: "grey" as const }] };
                }),
                totalRow(`${A.short} overall`, count(f.nA), "100%", "100%", ""),
              ],
              note: "Export list: one line per cashier with these figures and the week. No receipts or notes about the person; those come from their own investigation.",
            },
            { kind: "links", title: "Open", links: two.map((c) => ({ cashier: c.key, name: c.label, what: `${count(c.events.length)} ${n}` })) },
          ]
        : [{ kind: "facts", rows: [{ k: "Top two", v: `${Math.round(f.topA.both)}% of the store’s ${n}, against ${Math.round(f.topB.both)}% at ${B.short}` }] }],
    },
    {
      key: "pricing",
      label: "Pricing",
      claim: pricing.length ? `${count(pricing.length)} ${pricing.length === 1 ? "item" : "items"} rung again and again` : "No item repeats",
      sub: pricing.length ? "Worth checking each rings at the right price before anything else." : `No item turns up on ${PRICING_MIN} or more receipts.`,
      blocks: pricing.length
        ? [
            {
              kind: "table",
              actions: [action("Copy UPCs", { copy: pricing.map(([code]) => code).join("\n") }), action("Export list", { csv: csv("pricing", pricingEvents) })],
              cols: "items",
              head: ["Item", "UPC", "Receipts", `At ${B.short}`],
              right: [2, 3],
              rows: pricing.map(([code, v]) => ({ cells: [{ t: v.label, b: true }, code, { t: count(v.events.length), hot: true }, count(codesB.get(code)?.events.length ?? 0)] })),
            },
          ]
        : [],
    },
    {
      key: "equipment",
      label: "Equipment",
      claim: lane ? `${lane.label} holds ${Math.round(lane.share)}% of the ${n}` : "No lane stands out",
      sub: lane ? "Worth checking its scanner and drawer." : `${A.short}’s lanes carry their ${n} much as ${B.short}’s do.`,
      blocks: lane
        ? [
            {
              kind: "table",
              actions: [
                action("Copy lane and dates", { copy: `${lane.label}, week of ${dayText(f.d.weekStart)}` }),
                action("Export list", { csv: csv("equipment", laneEvents) }),
              ],
              cols: "lanes",
              head: ["Lane", "Receipts", "Of the store’s", `${B.short} busiest`],
              right: [1, 2, 3],
              rows: f.lanesA.slice(0, 6).map((l, i) => ({ cells: [{ t: l.label, b: i === 0 }, count(l.events.length), { t: `${Math.round(l.share)}%`, hot: i === 0 }, i === 0 ? `${Math.round(f.lanesB[0]?.share ?? 0)}%` : ""] })),
            },
          ]
        : [],
    },
    {
      key: "manager",
      label: "Store manager",
      claim: storeWide ? "A store-wide rise to talk through" : "Nothing store-wide this week",
      sub: storeWide
        ? `The ${n} are up across the hours, lanes and staff rather than in one place, so it is a store practice to talk through.`
        : "The excess sits in particular places rather than across the staff. The list stays so it is clear it was checked.",
      blocks: [
        {
          kind: "facts",
          rows: [
            { k: "Spread?", v: f.concentrated ? `no: two cashiers ring ${Math.round(f.topA.both)}%` : `yes: the top two ring ${Math.round(f.topA.both)}%` },
            { k: "Every lane?", v: f.laneStands ? `no: ${f.lanesA[0]?.label.toLowerCase()} stands out` : "yes: no lane stands out" },
            { k: "Every hour?", v: f.hoursRun ? `no: ${bandLabel([BANDS[f.hoursRun.from][0], BANDS[f.hoursRun.to - 1][1]]).toLowerCase()} stands out` : "yes: no hours stand out" },
          ],
        },
      ],
    },
    {
      key: "noone",
      label: "No one",
      claim: `${count(noOne.length)} receipts fit the store’s usual pattern`,
      sub: "Outside the windows, not on a repeated item or the lane that stands out, with nothing after them. Left off every list, and shown here so nothing quietly drops out.",
      blocks: [
        {
          kind: "table",
          actions: [action("Export list", { csv: csv("no-one", noOne) })],
          cols: "leftOff",
          head: ["When", "Receipts", metric === "qty" ? "Count" : "Rung"],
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
    claim: footage.length || two.length || pricing.length || lane ? "Every trend has someone who can look into it." : "Nothing here needs handing to anyone.",
    fig: `${count(onList.size)} receipts`,
    figSub: `of ${count(f.nA)} are on someone’s list | ${count(noOne.length)} fit the store’s usual pattern`,
    figHot: onList.size > 0,
    rowsTitle: "Who gets a list",
    rows,
    lower: [
      { key: "found", label: "What it found", claim: "", sub: "", blocks: [{ kind: "facts", rows: found.map((c) => ({ k: c.q.replace(/\?$/, ""), v: c.a })) }] },
      { key: "could", label: "Could also be", claim: "", sub: "", blocks: [{ kind: "facts", intro: "The data fits more than one reading. The receipts and the tape decide which.", rows: COULD_ALSO_BE }] },
    ],
    slides,
    defaultPick: rows.find((r) => r.mark !== "grey")?.key ?? "noone",
  };
};
