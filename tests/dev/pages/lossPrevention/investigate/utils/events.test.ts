import { describe, expect, it } from "vitest";
import {
  aroundOf,
  aroundText,
  eventsOf,
  moneyAfter,
  overlapsOf,
  overridesOf,
  paymentsOf,
  refundOutcome,
  shiftNoSales,
  trainingReceipts,
} from "@/pages/lossPrevention/dev/investigate/utils/events";
import { moneySlide } from "@/pages/lossPrevention/dev/investigate/utils/money";
import { countedEvents, sideOf } from "@/pages/lossPrevention/dev/investigate/utils/data";
import { aheadRun } from "@/pages/lossPrevention/dev/investigate/utils/shares";
import { windowsOf } from "@/pages/lossPrevention/dev/investigate/utils/windows";
import type { ExceptionLine } from "@/api/exceptionLines";

/*
 * The investigation's arithmetic: a receipt's lines of the type are one event, training receipts are left out,
 * and what came after a void is read as a sequence on the same lane: a refund on the receipt or minutes after, a
 * paid out a few receipts after, a No Sale beside it.
 */

let n = 0;
const line = (over: Partial<ExceptionLine>): ExceptionLine => ({
  storeid: 27, store_name: "027 - IGA GLASGOW KY", store_number: "027", sale_type: "Voided", sale_date: "2026-11-20",
  line_number: ++n, terminal: 3, total_sales: 10, net_sales: 10, sale_id: "27-100-3-11-20-2026", product_code: "0283600123",
  product_description: "CIG CARTON KING", price_type: null, qty: 1, weight: null, is_discounted: false, is_coupon: false,
  total_rounded_tax: 0, cashier_number: 12, cashier_name: "Dana R.", sale_start_time: "181200", sale_end_time: null, ...over,
});

describe("LP Investigate's events", () => {
  it("makes one event of a receipt's lines and leaves training receipts out", () => {
    const lines = [
      line({ total_sales: 10 }),
      line({ total_sales: 5, product_code: "0018200007", product_description: "BEER 12PK CAN" }),
      line({ sale_id: "27-101-3-11-20-2026", total_sales: 20 }),
      line({ sale_id: "27-102-3-11-20-2026", sale_type: "TRAIN", total_sales: 21.25 }),
      line({ sale_id: "27-102-3-11-20-2026", total_sales: 7 }),
    ];
    const training = trainingReceipts(lines);
    const events = eventsOf(lines, "Voided", training);
    expect(training.size).toBe(1);
    expect(events.map((e) => e.saleId)).toEqual(["27-100-3-11-20-2026", "27-101-3-11-20-2026"]);
    expect(events[0].amount).toBe(15);
    expect(events[0].items.map((i) => i.label)).toEqual(["CIG CARTON KING", "BEER 12PK CAN"]);
    expect(events[0].saleNo).toBe(100);
  });

  it("reads a refund minutes after a void on the same lane by the same cashier, and a paid out a few receipts after", () => {
    const lines = [
      line({}),
      line({ sale_id: "27-103-3-11-20-2026", sale_type: "Refunded", total_sales: -30, product_code: "GROCERY", product_description: "Grocery", sale_start_time: "182000" }),
      line({ sale_id: "27-103-3-11-20-2026", sale_type: "Tender", total_sales: -30, product_code: null, product_description: "Cash", sale_start_time: "182000" }),
      line({ sale_id: "27-104-3-11-20-2026", sale_type: "No Sale", total_sales: 0, sale_start_time: "181300" }),
    ];
    const events = eventsOf(lines, "Voided", new Set());
    const paid = [{ sale_id: "27-102-3-11-20-2026", sale_date: "2026-11-20", terminal: 3, cashier_number: 12, cashier_name: "Dana R.", amount: 20 }];
    const around = aroundOf(events, lines, paid, new Set());
    const a = around.get("27-100-3-11-20-2026")!;
    expect(a.refundSoon?.amount).toBe(30);
    expect(a.paidOut?.amount).toBe(20);
    expect(a.noSaleNear).toBe(true);
    expect(aroundText(a)).toEqual({ t: "refund soon after", tag: "red" });
    // Each refund and paid out is counted once, however many voids sit before it.
    expect(moneyAfter(events, around)).toMatchObject({ n: 2, amount: 50 });
  });

  it("does not read a refund on another lane, or a paid out before the void, as coming after it", () => {
    const lines = [
      line({}),
      line({ sale_id: "27-103-4-11-20-2026", terminal: 4, sale_type: "Refunded", total_sales: -30, sale_start_time: "181500" }),
    ];
    const events = eventsOf(lines, "Voided", new Set());
    const paid = [{ sale_id: "27-99-3-11-20-2026", sale_date: "2026-11-20", terminal: 3, cashier_number: 12, cashier_name: "Dana R.", amount: 20 }];
    const a = aroundOf(events, lines, paid, new Set()).get("27-100-3-11-20-2026")!;
    expect(a.refundSoon).toBeNull();
    expect(a.paidOut).toBeNull();
    expect(aroundText(a)).toBeNull();
  });

  it("reads a refund receipt's payment sign: paid back, an exchange, or nothing paid", () => {
    const lines = [
      line({ sale_id: "r1", sale_type: "Refunded", total_sales: -10 }),
      line({ sale_id: "r1", sale_type: "Tender", total_sales: -10 }),
      line({ sale_id: "r2", sale_type: "Refunded", total_sales: -10 }),
      line({ sale_id: "r2", sale_type: "Tender", total_sales: 20 }),
      line({ sale_id: "r3", sale_type: "Refunded", total_sales: -10 }),
      line({ sale_id: "r3", sale_type: "Cancelled", total_sales: 6 }),
      line({ sale_id: "r4", sale_type: "Refunded", total_sales: -10 }),
    ];
    const p = paymentsOf(lines);
    expect(["r1", "r2", "r3", "r4"].map((id) => refundOutcome(p.get(id)))).toEqual(["paidBack", "exchange", "nothing", "nothing"]);
  });

  it("marks the same item voided and refunded on one receipt, apart from another refund on it", () => {
    const lines = [
      line({ product_code: "0011", product_description: "BOLOGNA" }),
      line({ sale_type: "Refunded", total_sales: -9.99, product_code: "0011", product_description: "BOLOGNA" }),
      line({ sale_type: "Tender", total_sales: -10 }),
      line({ sale_id: "27-200-3-11-20-2026", sale_start_time: "190000" }),
      line({ sale_id: "27-200-3-11-20-2026", sale_type: "Refunded", total_sales: -5, product_code: "0099", sale_start_time: "190000" }),
      line({ sale_id: "27-200-3-11-20-2026", sale_type: "Tender", total_sales: -5, sale_start_time: "190000" }),
    ];
    const events = eventsOf(lines, "Voided", new Set());
    const around = aroundOf(events, lines, [], new Set());
    expect(around.get("27-100-3-11-20-2026")?.voidedRefunded).toBe(true);
    expect(around.get("27-200-3-11-20-2026")?.voidedRefunded).toBe(false);
    expect(aroundText(around.get("27-100-3-11-20-2026"))).toEqual({ t: "voided and refunded", tag: "red" });
    expect(moneyAfter(events, around)).toMatchObject({ same: { n: 2, amount: 14.99 }, voidedRefunded: { n: 1, amount: 9.99 } });
  });

  it("does not count an exchange, or a refund on a cancelled receipt, as money out after a void", () => {
    const lines = [
      line({}),
      line({ sale_type: "Refunded", total_sales: -9.99 }),
      line({ sale_type: "Tender", total_sales: 20 }),
      line({ sale_id: "27-200-3-11-20-2026", sale_start_time: "190000" }),
      line({ sale_id: "27-200-3-11-20-2026", sale_type: "Refunded", total_sales: -9.99, sale_start_time: "190000" }),
      line({ sale_id: "27-200-3-11-20-2026", sale_type: "Cancelled", total_sales: 5, sale_start_time: "190000" }),
    ];
    const events = eventsOf(lines, "Voided", new Set());
    expect(moneyAfter(events, aroundOf(events, lines, [], new Set()))).toMatchObject({ n: 0, amount: 0 });
  });

  it("splits the Refunded slide by what each receipt's payment did", () => {
    const lines = [
      line({ sale_id: "r1", sale_type: "Refunded", total_sales: -30, product_code: null }),
      line({ sale_id: "r1", sale_type: "Tender", total_sales: -30 }),
      line({ sale_id: "r2", sale_type: "Refunded", total_sales: -10 }),
      line({ sale_id: "r2", sale_type: "Tender", total_sales: 20 }),
    ];
    const side = sideOf(27, "027 - IGA GLASGOW KY", lines, [], [], "Refunded");
    const slide = moneySlide("Refunded", { name: side.name, short: side.short, events: side.week, around: new Map(), side, shift: 0 }, null);
    expect(slide.claim).toBe("027 paid back $30.00 on 1 of 2 refund receipts");
    expect(slide.out).toEqual({ n: 1, amount: 30 });
    // The largest refunds that paid back, biggest first, each opening its receipt.
    const largest = slide.blocks.find((b) => b.kind === "table" && b.title === "Largest refunds");
    expect(largest?.kind === "table" && largest.rows.map((r) => r.receipt?.saleId)).toEqual(["r1"]);
  });

  it("counts a refund once when it is on one void's receipt and minutes after another", () => {
    const lines = [
      line({ sale_id: "27-99-3-11-20-2026", sale_start_time: "180800" }),
      line({}),
      line({ sale_type: "Refunded", total_sales: -30, product_code: "0099" }),
      line({ sale_type: "Tender", total_sales: -30 }),
    ];
    const events = eventsOf(lines, "Voided", new Set());
    const around = aroundOf(events, lines, [], new Set());
    expect(around.get("27-99-3-11-20-2026")?.refundSoon?.amount).toBe(30);
    expect(moneyAfter(events, around)).toMatchObject({ n: 1, amount: 30, same: { n: 1 }, soon: { n: 0 } });
  });

  it("never reads an event as coming with itself: a refund has no refund on it, a No Sale none beside it", () => {
    const lines = [
      line({ sale_type: "Refunded", total_sales: -30 }),
      line({ sale_type: "Tender", total_sales: -30 }),
      line({ sale_id: "27-300-3-11-20-2026", sale_type: "No Sale", total_sales: 0, sale_start_time: "210000" }),
    ];
    const refunds = eventsOf(lines, "Refunded", new Set());
    expect(aroundText(aroundOf(refunds, lines, [], new Set()).get("27-100-3-11-20-2026"))).toBeNull();
    const noSales = eventsOf(lines, "No Sale", new Set());
    expect(aroundText(aroundOf(noSales, lines, [], new Set()).get("27-300-3-11-20-2026"))).toBeNull();
  });

  it("keeps refunds on their own receipt in the money when every type is read together, on their own line", () => {
    const lines = [line({ sale_type: "Refunded", total_sales: -30 }), line({ sale_type: "Tender", total_sales: -30 }), line({ sale_id: "27-400-5-11-20-2026", terminal: 5 })];
    const side = sideOf(27, "027 - IGA GLASGOW KY", lines, [], [], "all");
    const around = aroundOf(side.week, lines, [], new Set());
    const slide = moneySlide("all", { name: side.name, short: side.short, events: side.week, around, side, shift: 0 }, null);
    expect(slide.out).toEqual({ n: 1, amount: 30 });
    expect(slide.claim).toBe("$30.00 went out in refunds and paid outs");
    const table = slide.blocks.find((b) => b.kind === "table");
    expect(table?.kind === "table" && table.rows.map((r) => [r.cells[0], r.cells[1]])).toContainEqual(["Refunds on a receipt of their own", "1"]);
  });

  it("leaves the No Sales that open or close a day out of any weeks it counts, earlier ones too", () => {
    const day = (id: string, time: string, type = "No Sale") => line({ sale_id: id, sale_type: type, total_sales: 0, sale_start_time: time, sale_date: "2026-10-05" });
    expect(countedEvents([day("a", "070000"), day("b", "120000"), day("c", "160000")], "No Sale").map((e) => e.saleId)).toEqual(["b"]);
  });

  it("counts the sales backed up and claims nothing about money", () => {
    const side = sideOf(484, "484 - PLF BOWLING GREEN KY", [line({ storeid: 484, sale_type: "Backup", cashier_name: "SCO 3" })], [], [], "Backup");
    const slide = moneySlide("Backup", { name: side.name, short: side.short, events: side.week, around: new Map(), side, shift: 0 }, null);
    expect(slide.claim).toBe("1 sale backed up, $10.00 of items");
    expect(slide.out).toEqual({ n: 0, amount: 0 });
  });

  it("counts each item's price overrides, one cashier's when asked", () => {
    const lines = [
      line({ sale_type: "Modified", total_sales: 1.1, product_code: "0011", product_description: "CHICKEN BROTH" }),
      line({ sale_id: "27-101-3-11-20-2026", sale_type: "Modified", total_sales: 1.1, product_code: "0011", product_description: "CHICKEN BROTH" }),
      line({ sale_id: "27-102-3-11-20-2026", sale_type: "Modified", total_sales: 2, product_code: "0022", cashier_number: 20 }),
    ];
    expect(overridesOf(lines, new Set())).toEqual([
      { code: "0011", label: "CHICKEN BROTH", lines: 2, receipts: 2 },
      { code: "0022", label: "CIG CARTON KING", lines: 1, receipts: 1 },
    ]);
    expect(overridesOf(lines, new Set(), "20").map((o) => o.code)).toEqual(["0022"]);
  });

  it("finds the No Sales that open or close a cashier's day, and leaves them out of the figures", () => {
    const lines = [
      line({ sale_id: "n1", sale_type: "No Sale", total_sales: 0, sale_start_time: "070000" }),
      line({ sale_id: "s1", sale_type: "Tender", total_sales: 12, sale_start_time: "080000" }),
      line({ sale_id: "n2", sale_type: "No Sale", total_sales: 0, sale_start_time: "120000" }),
      line({ sale_id: "s2", sale_type: "Tender", total_sales: 9, sale_start_time: "150000" }),
      line({ sale_id: "n3", sale_type: "No Sale", total_sales: 0, sale_start_time: "160000" }),
    ];
    expect([...shiftNoSales(lines)].sort()).toEqual(["n1", "n3"]);
    const side = sideOf(27, "027 - IGA GLASGOW KY", lines, [], [], "No Sale");
    expect(side.week.map((ev) => ev.saleId)).toEqual(["n2"]);
    expect(side.shiftNoSales.size).toBe(2);
  });

  it("counts one cashier ringing on two lanes a minute apart as an overlapping login", () => {
    const lines = [line({}), line({ sale_id: "27-200-5-11-20-2026", terminal: 5, sale_start_time: "181300" })];
    expect(overlapsOf(lines).get("12")).toBe(1);
  });

  it("finds the windows: neighbouring hours on one day and lane with at least three receipts, biggest first", () => {
    const at = (no: number, time: string, lane = 3) => line({ sale_id: `27-${no}-${lane}-11-20-2026`, terminal: lane, sale_start_time: time, total_sales: 10 });
    const lines = [at(1, "180500"), at(2, "184000"), at(3, "191000"), at(4, "200000"), at(5, "090000", 1), at(6, "093000", 1)];
    const windows = windowsOf(eventsOf(lines, "Voided", new Set()), "amount");
    expect(windows).toHaveLength(1);
    expect(windows[0]).toMatchObject({ lane: "3", from: 18, to: 21, amount: 40 });
  });

  it("finds the run of slots where this store is furthest ahead of the other", () => {
    expect(aheadRun([10, 10, 30, 30, 20], [20, 20, 15, 15, 30])).toEqual({ from: 2, to: 4, mine: 60, theirs: 30 });
    expect(aheadRun([20, 20], [20, 20])).toBeNull();
  });
});
