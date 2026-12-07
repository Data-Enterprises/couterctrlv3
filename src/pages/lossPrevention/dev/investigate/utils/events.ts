// Utils
import { cashierKeyOf, cashierLabelOf, clockOfLine, dayOfLine, hourOfLine, laneKeyOf } from "../../../../../utils/exceptionLines";
import { exceptionRowsOf } from "../../utils/lines";
import { NO_SALE_NEAR_MIN, OVERLAP_MIN, PAID_OUT_NEAR_RECEIPTS, REFUND_SOON_MIN } from ".";

// Interfaces
import type { ExceptionLine } from "../../../../../api/exceptionLines";
import type { LpPaidOut } from "../../../../../features/dev/devLossPreventionSlice";
import type { Around, LpEvent } from "../interfaces";

/** The sale type a training-mode line carries. */
export const TRAINING_TYPE = "TRAIN";

/** Receipts rung in training mode: every line on them is left out of every figure. */
export const trainingReceipts = (lines: ExceptionLine[]): Set<string> =>
  new Set(lines.filter((l) => l.sale_type === TRAINING_TYPE).map((l) => l.sale_id));

/** Minutes after midnight a line was rung, or null with no time. */
export const minuteOfLine = (l: Pick<ExceptionLine, "sale_start_time">): number | null => {
  const digits = String(l.sale_start_time ?? "").replace(/\D/g, "");
  if (digits.length < 3) return null;
  const even = digits.length % 2 === 1 ? `0${digits}` : digits;
  const h = Number(even.slice(0, 2));
  const m = Number(even.slice(2, 4));
  return h <= 23 && m <= 59 ? h * 60 + m : null;
};

/** The receipt's number on its lane, from its id (storeid-sale_id-terminal-M-D-Y). */
export const saleNoOf = (saleId: string): number => Number(saleId.split("-")[1]) || 0;

/**
 * Each receipt's lines of the type as one event, training receipts left out. Dollars are the type's signed sum taken
 * as a size, as the page adds them, so a void that reverses a coupon nets inside its own receipt.
 */
export const eventsOf = (lines: ExceptionLine[], type: string, training: Set<string>): LpEvent[] => {
  const byReceipt = new Map<string, ExceptionLine[]>();
  exceptionRowsOf(lines, type)
    .filter((l) => !training.has(l.sale_id))
    .forEach((l) => byReceipt.set(l.sale_id, [...(byReceipt.get(l.sale_id) ?? []), l]));
  return [...byReceipt.values()]
    .map((rows) => {
      const first = rows[0];
      const byType = new Map<string, number>();
      rows.forEach((r) => byType.set(r.sale_type, (byType.get(r.sale_type) ?? 0) + (r.total_sales ?? 0)));
      const byItem = new Map<string, { code: string; label: string; amount: number }>();
      rows.forEach((r) => {
        const code = r.product_code?.trim() ?? "";
        const label = r.product_description?.trim() || code || "No description";
        const k = code || label;
        const was = byItem.get(k) ?? { code, label, amount: 0 };
        byItem.set(k, { ...was, amount: was.amount + Math.abs(r.total_sales ?? 0) });
      });
      return {
        saleId: first.sale_id,
        storeid: first.storeid,
        day: dayOfLine(first),
        lane: laneKeyOf(first),
        cashier: cashierKeyOf(first),
        cashierName: cashierLabelOf(first),
        hour: hourOfLine(first),
        minute: minuteOfLine(first),
        clock: clockOfLine(first),
        saleNo: saleNoOf(first.sale_id),
        amount: [...byType.values()].reduce((s, v) => s + Math.abs(v), 0),
        qty: rows.reduce((s, r) => s + Math.abs(r.qty ?? 0), 0),
        lines: rows,
        items: [...byItem.values()].sort((a, b) => b.amount - a.amount),
        discounted: rows.some((r) => !!r.is_discounted),
        coupon: rows.some((r) => !!r.is_coupon),
      };
    })
    .sort((a, b) => a.day.localeCompare(b.day) || (a.minute ?? 0) - (b.minute ?? 0) || a.saleNo - b.saleNo);
};

/** What an event weighs in the picked measure: its dollars, or one for a type told in counts. */
export const sizeOf = (e: LpEvent, metric: "amount" | "qty"): number => (metric === "qty" ? 1 : e.amount);

/** Events added up in the picked measure. */
export const sumOf = (events: LpEvent[], metric: "amount" | "qty"): number => events.reduce((s, e) => s + sizeOf(e, metric), 0);

/** What a refund receipt did with money, read from its payment's sign: paid back, an exchange that took money in, or nothing paid. */
export type RefundOutcome = "paidBack" | "exchange" | "nothing";

/**
 * Each receipt's payment sign and whether it was cancelled, from the Tender and Cancelled lines the exception read
 * carries. Only the sign is read, never the sum as a figure: a payment keyed and voided reads as money in until the
 * backend marks voided lines, and payments typed as sales (gift cards, eWIC) are not in these lines at all.
 */
export const paymentsOf = (lines: ExceptionLine[]): Map<string, { tender: number; hasTender: boolean; cancelled: boolean }> => {
  const out = new Map<string, { tender: number; hasTender: boolean; cancelled: boolean }>();
  lines.forEach((l) => {
    const was = out.get(l.sale_id) ?? { tender: 0, hasTender: false, cancelled: false };
    if (l.sale_type === "Tender") out.set(l.sale_id, { ...was, tender: was.tender + (l.total_sales ?? 0), hasTender: true });
    else if (l.sale_type === "Cancelled") out.set(l.sale_id, { ...was, cancelled: true });
    else if (!out.has(l.sale_id)) out.set(l.sale_id, was);
  });
  return out;
};

/** A refund receipt's outcome: cancelled or with no payment is nothing paid; a negative payment paid money back; a positive one was an exchange. */
export const refundOutcome = (p: { tender: number; hasTender: boolean; cancelled: boolean } | undefined): RefundOutcome => {
  if (!p || p.cancelled || !p.hasTender) return "nothing";
  if (p.tender < -0.005) return "paidBack";
  return p.tender > 0.005 ? "exchange" : "nothing";
};

/** An item's price overrides (Modified lines) in a week: how many, on how many receipts. */
export interface Override {
  code: string;
  label: string;
  lines: number;
  receipts: number;
}

/** Price overrides by item, most first, training left out; only one cashier's when a cashier is given. */
export const overridesOf = (lines: ExceptionLine[], training: Set<string>, cashier?: string): Override[] => {
  const by = new Map<string, { label: string; lines: number; receipts: Set<string> }>();
  lines
    .filter((l) => l.sale_type === "Modified" && !training.has(l.sale_id) && (cashier === undefined || cashierKeyOf(l) === cashier))
    .forEach((l) => {
      const code = l.product_code?.trim() || l.product_description?.trim() || "";
      const was = by.get(code) ?? { label: l.product_description?.trim() || code, lines: 0, receipts: new Set<string>() };
      was.lines += 1;
      was.receipts.add(l.sale_id);
      by.set(code, was);
    });
  return [...by.entries()].map(([code, v]) => ({ code, label: v.label, lines: v.lines, receipts: v.receipts.size })).sort((a, b) => b.lines - a.lines);
};

/**
 * No Sales that open or close a cashier's day: their first or last receipt of the day, which opens the drawer at log-in
 * or log-out when there is no customer sale to open it. Read from every line the exception read carries (tenders
 * included), so a cashier's day is all of their receipts, not only their exceptions.
 */
export const shiftNoSales = (lines: ExceptionLine[]): Set<string> => {
  const byDay = new Map<string, { saleId: string; minute: number }[]>();
  const noSale = new Set(lines.filter((l) => l.sale_type === "No Sale").map((l) => l.sale_id));
  lines.forEach((l) => {
    const minute = minuteOfLine(l);
    const k = `${cashierKeyOf(l)}|${dayOfLine(l)}`;
    if (minute === null || !cashierKeyOf(l)) return;
    byDay.set(k, [...(byDay.get(k) ?? []), { saleId: l.sale_id, minute }]);
  });
  const out = new Set<string>();
  byDay.forEach((rows) => {
    rows.sort((a, b) => a.minute - b.minute);
    [rows[0], rows[rows.length - 1]].forEach((r) => r && noSale.has(r.saleId) && out.add(r.saleId));
  });
  return out;
};

/** True when a refund line is keyed to a department rather than an item, so there is no item code to check. */
export const isDeptKeyed = (l: Pick<ExceptionLine, "product_code">): boolean => !/\d{6,}/.test(l.product_code ?? "");

/** True for a receipt whose only exceptions are refunds: it is the refund, so no refund came with it. */
export const isRefundOnly = (e: LpEvent): boolean => e.lines.every((l) => l.sale_type === "Refunded");

/**
 * What came around each event, never the event itself. A refund that paid money back on the same receipt, or on the same lane by the same
 * cashier within minutes after; a paid out on the same lane within a few receipts after (paid outs carry no time); a No Sale on the same
 * lane within a couple of minutes; the same item on another of these events that day. Sequences, never links: a
 * refund does not name the sale it undoes.
 */
export const aroundOf = (events: LpEvent[], allWeek: ExceptionLine[], paidOuts: LpPaidOut[], training: Set<string>): Map<string, Around> => {
  // Only a refund that paid money back is money out: an exchange took money in, and a cancelled receipt paid nothing.
  const payments = paymentsOf(allWeek);
  const refunds = eventsOf(allWeek, "Refunded", training).filter((r) => refundOutcome(payments.get(r.saleId)) === "paidBack");
  const noSales = eventsOf(allWeek, "No Sale", training);
  // Each receipt's voided and refunded item codes, for the same item voided and refunded on one receipt.
  const codes = new Map<string, { voided: Set<string>; refunded: Set<string> }>();
  allWeek.forEach((l) => {
    const code = l.product_code?.trim();
    if (!code || (l.sale_type !== "Voided" && l.sale_type !== "Refunded")) return;
    const c = codes.get(l.sale_id) ?? { voided: new Set<string>(), refunded: new Set<string>() };
    (l.sale_type === "Voided" ? c.voided : c.refunded).add(code);
    codes.set(l.sale_id, c);
  });
  const itemDays = new Map<string, number>();
  events.forEach((e) => e.items.forEach((i) => i.code && itemDays.set(`${e.day}|${i.code}`, (itemDays.get(`${e.day}|${i.code}`) ?? 0) + 1)));
  const out = new Map<string, Around>();
  events.forEach((e) => {
    const paidBack = refunds.find((r) => r.saleId === e.saleId) ?? null;
    const refundSame = isRefundOnly(e) ? null : paidBack;
    const refundSoon =
      refunds.find(
        (r) =>
          r.saleId !== e.saleId &&
          r.day === e.day &&
          r.lane === e.lane &&
          r.cashier === e.cashier &&
          r.minute !== null &&
          e.minute !== null &&
          r.minute >= e.minute &&
          r.minute - e.minute <= REFUND_SOON_MIN,
      ) ?? null;
    const paidOut =
      paidOuts.find((p) => {
        if (p.sale_date.slice(0, 10) !== e.day || String(p.terminal).trim() !== e.lane) return false;
        const gap = saleNoOf(p.sale_id) - e.saleNo;
        return gap > 0 && gap <= PAID_OUT_NEAR_RECEIPTS;
      }) ?? null;
    const noSaleNear = noSales.some(
      (n) => n.saleId !== e.saleId && n.day === e.day && n.lane === e.lane && n.minute !== null && e.minute !== null && Math.abs(n.minute - e.minute) <= NO_SALE_NEAR_MIN,
    );
    const sameItem = e.items.some((i) => i.code && (itemDays.get(`${e.day}|${i.code}`) ?? 0) > 1);
    const c = codes.get(e.saleId);
    const voidedRefunded = !!paidBack && !!c && [...c.voided].some((code) => c.refunded.has(code));
    out.set(e.saleId, { refundSame, voidedRefunded, refundSoon, paidOut, noSaleNear, sameItem });
  });
  return out;
};

/** What came after an event, as a few words and a tag colour for the receipts tables; null when nothing did. */
export const aroundText = (a: Around | undefined): { t: string; tag: "red" | "amber" } | null => {
  if (!a) return null;
  if (a.voidedRefunded) return { t: "voided and refunded", tag: "red" };
  if (a.refundSame) return { t: "refund on the receipt", tag: "red" };
  if (a.refundSoon) return { t: "refund soon after", tag: "red" };
  if (a.paidOut) return { t: "paid out soon after", tag: "red" };
  if (a.noSaleNear) return { t: "No Sale beside it", tag: "amber" };
  if (a.sameItem) return { t: "same item again", tag: "amber" };
  return null;
};

/** Money that went out right after the events: refunds and paid outs, each counted once. A refund on one event's own
 *  receipt is not counted again as coming soon after another. */
export const moneyAfter = (events: LpEvent[], around: Map<string, Around>) => {
  const sameIds = new Set<string>();
  const bothIds = new Set<string>();
  const soonIds = new Set<string>();
  const paidIds = new Set<string>();
  let same = 0;
  let both = 0;
  let soon = 0;
  let paid = 0;
  events.forEach((e) => {
    const a = around.get(e.saleId);
    if (!a) return;
    if (a.refundSame && !sameIds.has(a.refundSame.saleId)) {
      sameIds.add(a.refundSame.saleId);
      same += a.refundSame.amount;
      if (a.voidedRefunded) {
        bothIds.add(a.refundSame.saleId);
        both += a.refundSame.amount;
      }
    }
  });
  events.forEach((e) => {
    const a = around.get(e.saleId);
    if (!a) return;
    if (a.refundSoon && !sameIds.has(a.refundSoon.saleId) && !soonIds.has(a.refundSoon.saleId)) {
      soonIds.add(a.refundSoon.saleId);
      soon += a.refundSoon.amount;
    }
    if (a.paidOut && !paidIds.has(a.paidOut.sale_id)) {
      paidIds.add(a.paidOut.sale_id);
      paid += Math.abs(a.paidOut.amount);
    }
  });
  return {
    same: { n: sameIds.size, amount: same },
    /** Of those on the same receipt, the ones where the same item was voided and refunded. */
    voidedRefunded: { n: bothIds.size, amount: both },
    soon: { n: soonIds.size, amount: soon },
    paid: { n: paidIds.size, amount: paid },
    n: sameIds.size + soonIds.size + paidIds.size,
    amount: same + soon + paid,
    /** The refund receipts counted. */
    refundIds: new Set([...sameIds, ...soonIds]),
  };
};

/** How often each kind of thing came with the events, per 100 events, so the bigger store is not read as worse. */
export const aroundRates = (events: LpEvent[], around: Map<string, Around>) => {
  const n = events.length;
  const per = (f: (a: Around) => boolean) => (n ? (events.filter((e) => { const a = around.get(e.saleId); return !!a && f(a); }).length / n) * 100 : 0);
  return {
    refund: per((a) => !!a.refundSame || !!a.refundSoon),
    noSale: per((a) => a.noSaleNear),
    sameItem: per((a) => a.sameItem),
    paidOut: per((a) => !!a.paidOut),
  };
};

/**
 * Overlapping logins: one cashier's receipts on two different lanes within a couple of minutes, which reads as an
 * ID someone else was using. Counted as receipts.
 */
export const overlapsOf = (lines: ExceptionLine[]): Map<string, number> => {
  const byCashier = new Map<string, { lane: string; day: string; minute: number }[]>();
  lines.forEach((l) => {
    const minute = minuteOfLine(l);
    const k = cashierKeyOf(l);
    if (minute === null || !k) return;
    byCashier.set(k, [...(byCashier.get(k) ?? []), { lane: laneKeyOf(l), day: dayOfLine(l), minute }]);
  });
  const out = new Map<string, number>();
  byCashier.forEach((rows, k) => {
    rows.sort((a, b) => a.day.localeCompare(b.day) || a.minute - b.minute);
    let n = 0;
    for (let i = 1; i < rows.length; i++) {
      const a = rows[i - 1];
      const b = rows[i];
      if (a.day === b.day && a.lane !== b.lane && b.minute - a.minute <= OVERLAP_MIN) n++;
    }
    if (n) out.set(k, n);
  });
  return out;
};
