// Utils
import { boardRow, figure, receiptOf, totalRow } from "../../utils/board";
import { aroundRates, isDeptKeyed, rerungCheaper } from "../../utils/events";
import { slicesOf } from "../../utils/shares";
import { count, dayText, money, noun, pct } from "../../utils";

// Interfaces
import type { Board, LpEvent, Slide, TableRow } from "../../interfaces";
import type { CashierFacts } from "./facts";

/** Each item on a set of events, by its code, with the events it is on. */
const itemSlices = (events: LpEvent[], metric: "amount" | "qty") =>
  slicesOf(
    events.flatMap((e) => e.items.map((i) => ({ ...e, items: [i], amount: i.amount }))),
    (e) => e.items[0].code || e.items[0].label,
    (e) => e.items[0].label,
    metric,
  );

/**
 * Cashier Where and what: the lane, the items, the refunds after their events, discounts and coupons on them, and
 * "sold again for less", which needs the item sales lines the backend has not confirmed. Below, what came with their
 * events against the store's other cashiers, per 100.
 */
export const cashierWhat = (f: CashierFacts): Board => {
  const { metric, type, name } = f;
  const n = noun(type);
  const lane = f.lanes[0];
  const othersOnLane = f.othersLanes.find((o) => o.key === lane?.key)?.share ?? 0;
  const items = itemSlices(f.own, metric);
  const othersItems = itemSlices(f.others, metric);
  const refunds = f.own
    .map((e) => ({ e, a: f.around.get(e.saleId) }))
    .filter(({ a }) => !!a && (!!a.refundSame || !!a.refundSoon))
    .map(({ e, a }) => ({ e, r: (a!.refundSame ?? a!.refundSoon)! }));
  const deptKeyed = refunds.filter(({ r }) => r.lines.some(isDeptKeyed)).length;
  const disc = f.own.filter((e) => e.discounted).length;
  const coup = f.own.filter((e) => e.coupon).length;
  const oDisc = f.others.length ? (f.others.filter((e) => e.discounted).length / f.others.length) * 100 : 0;
  const oCoup = f.others.length ? (f.others.filter((e) => e.coupon).length / f.others.length) * 100 : 0;
  const cheaper = rerungCheaper(f.own, f.S.allWeek);
  const ra = aroundRates(f.own, f.around);
  const rb = aroundRates(f.others, f.around);
  const rate = (label: string, a: number, b: number) => ({ label, a, b, aText: a.toFixed(1), bText: b.toFixed(1), hot: a > b * 1.5 && a - b >= 1 });

  const rows = [
    boardRow("lane", "Lane", lane?.label ?? "—", lane ? `${Math.round(lane.share)}% of theirs; others ${Math.round(othersOnLane)}%` : "", lane ? `${count(lane.events.length)} ${n}` : "", lane && lane.share - othersOnLane >= 10 ? "red" : "grey", false),
    boardRow("items", "Items", items[0]?.label ?? "—", items[0] ? `${count(items[0].events.length)} ${n}` : "", items[0] ? figure(items[0].size, metric) : "", items[0] && items[0].events.length >= 3 ? "amber" : "grey"),
    boardRow("refunds", "Refunds", deptKeyed ? `${count(deptKeyed)} keyed to a department` : "right after their events", `${count(refunds.length)} refunds`, refunds.length ? money(refunds.reduce((s, x) => s + x.r.amount, 0)) : "", refunds.length ? "red" : "grey"),
    boardRow("discounts", "Discounts and coupons", "on their events", `${count(disc + coup)} receipts`, "", disc + coup ? "amber" : "grey", false),
    cheaper.length
      ? boardRow("again", "Rung again for less", "on the same receipt", `${count(cheaper.length)} ${cheaper.length === 1 ? "item" : "items"}`, money(cheaper.reduce((s, c) => s + (c.voided - c.rung), 0)), "red")
      : boardRow("again", "Rung again for less", "none on the same receipt", "", "", "grey", false),
  ];

  const refundRows: TableRow[] = [
    ...refunds.slice(0, 8).map(({ e, r }) => ({
      cells: [{ t: `${dayText(e.day).split(" ")[0]} ${r.clock || e.clock}`, b: true }, r.items.map((i) => i.label).join(", "), r.lines.some(isDeptKeyed) ? { t: "no item code to check", tag: "red" as const } : { t: r.saleId === e.saleId ? "on the same receipt" : "soon after", tag: "amber" as const }, { t: money(r.amount), hot: true }],
      receipt: receiptOf(r),
    })),
    ...(refunds.length ? [totalRow(`${count(refunds.length)} refunds`, "", "", money(refunds.reduce((s, x) => s + x.r.amount, 0)))] : []),
  ];

  const slides: Slide[] = [
    {
      key: "lane",
      label: "Lane",
      claim: lane ? `${lane.label} holds ${Math.round(lane.share)}% of their ${n}` : `No lane for their ${n}`,
      sub: lane ? `The store’s other cashiers ring ${Math.round(othersOnLane)}% of theirs there.` : "",
      blocks: [
        {
          kind: "pair",
          boxes: [
            { title: `${name} on ${lane?.label.toLowerCase() ?? "the lane"}`, tone: "mine", stats: [{ label: n[0].toUpperCase() + n.slice(1), value: count(lane?.events.length ?? 0), hot: true }, { label: "Of theirs", value: `${Math.round(lane?.share ?? 0)}%`, hot: true }] },
            { title: `Others on ${lane?.label.toLowerCase() ?? "the lane"}`, tone: "theirs", stats: [{ label: n[0].toUpperCase() + n.slice(1), value: count(f.others.filter((e) => e.lane === lane?.key).length) }, { label: "Of theirs", value: `${Math.round(othersOnLane)}%` }] },
          ],
        },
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
            return { label: l.label, a: l.share, b: theirs, aText: `${Math.round(l.share)}%`, bText: `${Math.round(theirs)}%`, hot: i === 0 && l.share - theirs >= 10 };
          }),
          note: "High on one lane only could also point at the lane: its scanner or drawer.",
        },
      ],
    },
    {
      key: "items",
      label: "Items",
      claim: items[0] ? `${items[0].label} is on ${count(items[0].events.length)} of their ${n}` : `No items on their ${n}`,
      sub: items[0] ? `The store’s other cashiers have it on ${count(othersItems.find((o) => o.key === items[0].key)?.events.length ?? 0)} of theirs.` : "",
      blocks: [
        {
          kind: "table",
          title: "Their items",
          boxed: true,
          cols: "items",
          head: ["Item", "UPC", "Theirs", "Others’"],
          right: [2, 3],
          rows: items.slice(0, 8).map((it, i) => ({ cells: [{ t: it.label, b: true }, it.events[0]?.items[0]?.code ?? "", { t: count(it.events.length), hot: i === 0 }, count(othersItems.find((o) => o.key === it.key)?.events.length ?? 0)] })),
          note: "Worth checking the top item rings at the right price before anything else.",
        },
      ],
    },
    {
      key: "refunds",
      label: "Refunds",
      claim: refunds.length ? `${count(refunds.length)} ${refunds.length === 1 ? "refund came" : "refunds came"} right after their ${n}` : `No refund came right after their ${n}`,
      sub: "On the same receipt, or on the same lane by them within minutes.",
      blocks: refunds.length
        ? [
            {
              kind: "table",
              title: "The refunds",
              boxed: true,
              cols: "refunds",
              head: ["When", "What was refunded", "Why it stands out", "Paid back"],
              right: [3],
              rows: refundRows,
              note: "Could be a customer return or a correction; a refund does not name the sale it undoes. The tape shows which.",
            },
          ]
        : [],
    },
    {
      key: "discounts",
      label: "Discounts and coupons",
      claim: disc + coup ? `${count(disc + coup)} of their ${n} carry a discount or a coupon` : `None of their ${n} carry a discount or a coupon`,
      sub: "Read from the lines’ discount and coupon flags.",
      blocks: [
        {
          kind: "table",
          title: "On their receipts this week",
          boxed: true,
          cols: "fourCol",
          head: ["", "Theirs", "Of theirs", "Others, per 100"],
          right: [1, 2, 3],
          rows: [
            { cells: [`Discounts on ${n}`, { t: count(disc), hot: disc > 0 }, pct(disc, f.own.length), oDisc.toFixed(1)] },
            { cells: [`Coupons on ${n}`, { t: count(coup), hot: coup > 0 }, pct(coup, f.own.length), oCoup.toFixed(1)] },
          ],
        },
      ],
    },
    {
      key: "again",
      label: "Rung again for less",
      claim: cheaper.length ? `${count(cheaper.length)} ${cheaper.length === 1 ? "item was" : "items were"} voided, then rung again cheaper on the same receipt` : "Nothing was rung again cheaper on the same receipt",
      sub: "A void, then the same item as a price override on the same receipt. A price override can be a real markdown; the receipt and the shelf price show which.",
      blocks: [
        ...(cheaper.length
          ? [
              {
                kind: "table" as const,
                title: "Voided, then rung again",
                boxed: true,
                cols: "refunds" as const,
                head: ["When", "Item", "Voided at, rung at", "Taken off"],
                right: [3],
                rows: cheaper.map((c) => ({
                  cells: [{ t: `${dayText(c.event.day).split(" ")[0]} ${c.event.clock}`, b: true }, c.label, `${money(c.voided)} \u2192 ${money(c.rung)}`, { t: money(c.voided - c.rung), hot: true }],
                  receipt: receiptOf(c.event),
                })),
              },
            ]
          : []),
        {
          kind: "facts" as const,
          intro: "On another receipt it needs the item sales lines, which the backend has not confirmed.",
          rows: [
            { k: "Would show", v: "the item, the price taken off, the price it sold at, how soon, and the lane" },
            { k: "Never claims", v: "that the two sales are linked; only that they sat close together" },
          ],
        },
      ],
    },
  ];

  const leadRow = rows.find((r) => r.mark === "red") ?? rows.find((r) => r.mark === "amber") ?? rows[0];
  return {
    claim: [lane && lane.share - othersOnLane >= 10 ? lane.label : "", items[0] && items[0].events.length >= 3 ? items[0].label : "", refunds.length ? `${count(refunds.length)} ${refunds.length === 1 ? "refund" : "refunds"} right after` : ""]
      .filter(Boolean)
      .join(", ")
      .replace(/^(.)/, (c) => c.toUpperCase())
      .concat(rows.some((r) => r.mark !== "grey") ? " stand out." : "Nothing about the lane, items or refunds stands out."),
    fig: lane ? `${Math.round(lane.share)}%` : count(f.own.length),
    figSub: lane ? `of their ${n} on ${lane.label.toLowerCase()}, where the others ring ${Math.round(othersOnLane)}% of theirs` : `${n} this week`,
    figHot: !!lane && lane.share - othersOnLane >= 10,
    rowsTitle: "What stands out",
    rows,
    lower: [
      {
        key: "around",
        label: `Around their ${n}`,
        claim: "",
        sub: "",
        blocks: [
          {
            kind: "bars",
            title: `Per 100 ${n}`,
            key: [
              { label: name, tone: "mine" },
              { label: "the store’s other cashiers", tone: "theirs" },
            ],
            firstHead: "What came with them",
            rows: [rate("Refund followed", ra.refund, rb.refund), rate("No Sale beside it", ra.noSale, rb.noSale), rate("Same item again", ra.sameItem, rb.sameItem), rate("Paid out soon after", ra.paidOut, rb.paidOut)],
          },
        ],
      },
    ],
    slides,
    defaultPick: leadRow.key,
  };
};
