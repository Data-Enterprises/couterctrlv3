// Utils
import { ALL_TYPES } from "../../utils/lines";
import { eventsOf, isDeptKeyed, isRefundOnly, moneyAfter, paymentsOf, refundOutcome, trainingReceipts } from "./events";
import { itemsText, receiptOf, totalRow } from "./board";
import { count, dayText, money, NO_SALE_NEAR_MIN, noun, PAID_OUT_NEAR_RECEIPTS, REFUND_SOON_MIN } from ".";

// Interfaces
import type { Around, Evidence, LpEvent, StoreSide } from "../interfaces";

/** A side of the money question: who it is, its events and what came around them. */
interface MoneySide {
  name: string;
  short: string;
  events: LpEvent[];
  around: Map<string, Around>;
  side: StoreSide;
  /** No Sales that opened or closed a day, counted apart: the store's, or the cashier's own. */
  shift: number;
}

/** The money slide: what it says and its evidence. */
interface MoneySlide {
  claim: string;
  sub: string;
  blocks: Evidence[];
  /** Money out near the events, for the check; for No Sales, how many sat beside a void. */
  out: { n: number; amount: number };
}

/**
 * Refunds split by what the receipt's payment did: paid back (keyed to a department, with no item code to check, or
 * rung on an item), an exchange that took money in, or nothing paid (cancelled, or no payment).
 */
const refundKinds = (refunds: LpEvent[], side: StoreSide) => {
  const payments = paymentsOf(side.allWeek);
  const by = (o: string) => refunds.filter((r) => refundOutcome(payments.get(r.saleId)) === o);
  const back = by("paidBack");
  const dept = back.filter((r) => r.lines.some(isDeptKeyed));
  const item = back.filter((r) => !r.lines.some(isDeptKeyed));
  // The same item voided and refunded on the receipt.
  const voidedCodes = (saleId: string) => new Set(side.allWeek.filter((l) => l.sale_id === saleId && l.sale_type === "Voided" && l.product_code).map((l) => l.product_code!.trim()));
  const voided = back.filter((r) => {
    const v = voidedCodes(r.saleId);
    return r.items.some((i) => i.code && v.has(i.code));
  });
  const sum = (l: LpEvent[]) => l.reduce((s, e) => s + e.amount, 0);
  const pair = (l: LpEvent[]) => ({ n: l.length, amount: sum(l) });
  return { dept: pair(dept), item: pair(item), voided: pair(voided), exchange: pair(by("exchange")), nothing: pair(by("nothing")), back };
};

/** With every type read together, the refunds that paid back on a receipt of their own, and were not already counted as coming after another event. */
const refundsAlone = (side: MoneySide, counted: Set<string>) => {
  const payments = paymentsOf(side.side.allWeek);
  const alone = side.events.filter((e) => isRefundOnly(e) && !counted.has(e.saleId) && refundOutcome(payments.get(e.saleId)) === "paidBack");
  return { n: alone.length, amount: alone.reduce((s, e) => s + e.amount, 0) };
};

/** The most refunds listed by size. */
const LARGEST_REFUNDS = 6;

/** No Sales beside a void on the same lane, and No Sales rung back to back. */
const drawerOf = (events: LpEvent[], side: StoreSide) => {
  const voids = eventsOf(side.allWeek, "Voided", trainingReceipts(side.allWeek));
  const beside = events.filter((n) =>
    voids.some((v) => v.day === n.day && v.lane === n.lane && v.minute !== null && n.minute !== null && Math.abs(v.minute - n.minute) <= NO_SALE_NEAR_MIN),
  ).length;
  const sorted = [...events].sort((a, b) => a.lane.localeCompare(b.lane) || a.day.localeCompare(b.day) || a.saleNo - b.saleNo);
  let backToBack = 0;
  for (let i = 1; i < sorted.length; i++) {
    const a = sorted[i - 1];
    const b = sorted[i];
    if (a.lane === b.lane && a.day === b.day && b.saleNo - a.saleNo === 1) backToBack++;
  }
  return { beside, backToBack };
};

/**
 * Does it move money? A void, a cancel or a backup never does on its own: the line keeps its price and is left out of
 * the tender. Money goes out as a refund or a paid out, so what is shown is those, right after the events. A refund is
 * itself money out; a No Sale rings nothing, so its slide is the drawer.
 */
export const moneySlide = (type: string, mine: MoneySide, theirs: MoneySide | null): MoneySlide => {
  const two = theirs !== null;
  if (type === "Refunded") {
    const a = refundKinds(mine.events, mine.side);
    const b = theirs ? refundKinds(theirs.events, theirs.side) : null;
    const amount = a.dept.amount + a.item.amount;
    const backN = a.dept.n + a.item.n;
    return {
      claim: `${mine.short} paid back ${money(amount)} on ${count(backN)} of ${count(mine.events.length)} refund receipts`,
      sub: `${count(a.exchange.n)} exchanges took money in | ${count(a.nothing.n)} paid nothing`,
      out: { n: backN, amount },
      blocks: [
        {
          kind: "table",
          cols: two ? "moneyAfter" : "threeCol",
          head: two ? ["", "Count", mine.short, "Count", theirs!.short] : ["", "Refunds", "Paid back"],
          right: two ? [1, 2, 3, 4] : [1, 2],
          rows: [
            { cells: ["Keyed to a department", count(a.dept.n), { t: money(a.dept.amount), hot: a.dept.n > 0 }, ...(b ? [count(b.dept.n), money(b.dept.amount)] : [])] },
            { cells: ["Rung on an item", count(a.item.n), money(a.item.amount), ...(b ? [count(b.item.n), money(b.item.amount)] : [])] },
            totalRow("Paid back", count(backN), money(amount), ...(b ? [count(b.dept.n + b.item.n), money(b.dept.amount + b.item.amount)] : [])),
            { cells: ["Of these, the same item voided on the receipt", count(a.voided.n), { t: money(a.voided.amount), hot: a.voided.n > 0 }, ...(b ? [count(b.voided.n), money(b.voided.amount)] : [])] },
            { cells: ["Exchanges: money came in", count(a.exchange.n), money(a.exchange.amount), ...(b ? [count(b.exchange.n), money(b.exchange.amount)] : [])] },
            { cells: ["Nothing paid: cancelled, or no payment", count(a.nothing.n), money(a.nothing.amount), ...(b ? [count(b.nothing.n), money(b.nothing.amount)] : [])] },
          ],
          note: "A payment keyed and voided can read as an exchange.",
        },
        {
          kind: "table",
          title: "Largest refunds",
          boxed: true,
          cols: "refunds",
          head: ["When", "What was refunded", "Cashier", "Paid back"],
          right: [3],
          rows: [...a.back]
            .sort((x, y) => y.amount - x.amount)
            .slice(0, LARGEST_REFUNDS)
            .map((r, k) => ({
              cells: [{ t: `${dayText(r.day).split(" ")[0]} ${r.clock}`, b: true }, itemsText(r), r.cashierName, { t: money(r.amount), hot: k < 3 }],
              receipt: receiptOf(r),
            })),
        },
      ],
    };
  }
  if (type === "Backup") {
    const items = mine.events.reduce((s, e) => s + e.amount, 0);
    const bItems = theirs ? theirs.events.reduce((s, e) => s + e.amount, 0) : 0;
    return {
      claim: `${count(mine.events.length)} ${mine.events.length === 1 ? "sale" : "sales"} backed up, ${money(items)} of items`,
      sub: "",
      out: { n: 0, amount: 0 },
      blocks: [
        {
          kind: "table",
          cols: two ? "moneyAfter" : "threeCol",
          head: two ? ["", "Receipts", mine.short, "Receipts", theirs!.short] : ["", "Receipts", "Items on them"],
          right: two ? [1, 2, 3, 4] : [1, 2],
          rows: [{ cells: ["Sales backed up, and the items on them", count(mine.events.length), money(items), ...(theirs ? [count(theirs.events.length), money(bItems)] : [])] }],
        },
      ],
    };
  }
  if (type === "No Sale") {
    const a = drawerOf(mine.events, mine.side);
    const b = theirs ? drawerOf(theirs.events, theirs.side) : null;
    return {
      claim: `${count(a.beside)} beside a void | ${count(a.backToBack)} back to back`,
      sub: "",
      out: { n: a.beside, amount: 0 },
      blocks: [
        {
          kind: "table",
          title: "The drawer",
          boxed: true,
          cols: two ? "moneyAfter" : "threeCol",
          head: two ? ["", mine.short, "", theirs!.short, ""] : ["", "No Sales", ""],
          right: two ? [1, 3] : [1],
          rows: [
            { cells: [`Within ${NO_SALE_NEAR_MIN} min of a void, same lane`, { t: count(a.beside), hot: a.beside > 0 }, "", ...(b ? [count(b.beside), ""] : [])] },
            { cells: ["Back to back on one lane", { t: count(a.backToBack), hot: a.backToBack > 0 }, "", ...(b ? [count(b.backToBack), ""] : [])] },
            { cells: ["Opening or closing a day, not counted above", count(mine.shift), "", ...(theirs ? [count(theirs.shift), ""] : [])] },
          ],
        },
      ],
    };
  }
  const a = moneyAfter(mine.events, mine.around);
  const b = theirs ? moneyAfter(theirs.events, theirs.around) : null;
  const n = noun(type);
  // With every type together the refunds are events too, so the ones on their own receipt get their own line.
  const all = type === ALL_TYPES;
  const aloneA = all ? refundsAlone(mine, a.refundIds) : { n: 0, amount: 0 };
  const aloneB = all && theirs && b ? refundsAlone(theirs, b.refundIds) : { n: 0, amount: 0 };
  const out = { n: a.n + aloneA.n, amount: a.amount + aloneA.amount };
  return {
    claim: !out.n
      ? `Nothing went out ${all ? "in refunds or paid outs" : `right after the ${n}`}`
      : `${money(out.amount)} went out ${all ? "in refunds and paid outs" : `right after the ${n}`}`,
    sub: out.n ? `${count(out.n)} ${out.n === 1 ? "refund or paid out" : "refunds and paid outs"}` : "",
    out,
    blocks: [
      {
        kind: "pair",
        boxes: [
          {
            title: mine.name,
            tone: "mine",
            stats: [
              { label: n[0].toUpperCase() + n.slice(1), value: count(mine.events.length) },
              { label: "Refunds after", value: count(a.same.n + a.soon.n), hot: !!b && a.same.n + a.soon.n > b.same.n + b.soon.n },
              { label: "Paid outs after", value: count(a.paid.n), hot: !!b && a.paid.n > b.paid.n },
            ],
          },
          ...(theirs && b
            ? [
                {
                  title: theirs.name,
                  tone: "theirs" as const,
                  stats: [
                    { label: n[0].toUpperCase() + n.slice(1), value: count(theirs.events.length) },
                    { label: "Refunds after", value: count(b.same.n + b.soon.n) },
                    { label: "Paid outs after", value: count(b.paid.n) },
                  ],
                },
              ]
            : []),
        ],
      },
      {
        kind: "table",
        title: two ? undefined : `What came right after the ${n}`,
        boxed: !two,
        cols: two ? "moneyAfter" : "threeCol",
        head: two ? [`What came after`, "Count", mine.short, "Count", theirs!.short] : ["", "Times", "Money out"],
        right: two ? [1, 2, 3, 4] : [1, 2],
        rows: [
          {
            cells: [
              "Voided and refunded on the same receipt",
              count(a.voidedRefunded.n),
              { t: money(a.voidedRefunded.amount), hot: a.voidedRefunded.n > 0 },
              ...(b ? [count(b.voidedRefunded.n), money(b.voidedRefunded.amount)] : []),
            ],
          },
          {
            cells: [
              "Another refund on the same receipt",
              count(a.same.n - a.voidedRefunded.n),
              { t: money(a.same.amount - a.voidedRefunded.amount), hot: a.same.n > a.voidedRefunded.n },
              ...(b ? [count(b.same.n - b.voidedRefunded.n), money(b.same.amount - b.voidedRefunded.amount)] : []),
            ],
          },
          {
            cells: [`A refund within ${REFUND_SOON_MIN} min, same lane and cashier`, count(a.soon.n), { t: money(a.soon.amount), hot: a.soon.n > 0 }, ...(b ? [count(b.soon.n), money(b.soon.amount)] : [])],
          },
          {
            cells: [`A paid out within ${PAID_OUT_NEAR_RECEIPTS} receipts, same lane`, count(a.paid.n), { t: money(a.paid.amount), hot: a.paid.n > 0 }, ...(b ? [count(b.paid.n), money(b.paid.amount)] : [])],
          },
          ...(all
            ? [{ cells: ["Refunds on a receipt of their own", count(aloneA.n), { t: money(aloneA.amount), hot: aloneA.n > 0 }, ...(b ? [count(aloneB.n), money(aloneB.amount)] : [])] }]
            : []),
          totalRow(all ? "Money out" : "Money out right after", count(out.n), money(out.amount), ...(b ? [count(b.n + aloneB.n), money(b.amount + aloneB.amount)] : [])),
        ],
      },
    ],
  };
};
