import { describe, expect, it } from "vitest";
import { sideOf } from "@/pages/lossPrevention/dev/investigate/utils/data";
import { cashierFacts } from "@/pages/lossPrevention/dev/investigate/cashier/utils/facts";
import { cashierSummary } from "@/pages/lossPrevention/dev/investigate/cashier/utils/summary";
import { cashierHandoff } from "@/pages/lossPrevention/dev/investigate/cashier/utils/handoff";
import { cashierWhat } from "@/pages/lossPrevention/dev/investigate/cashier/utils/what";
import { cashierWhen } from "@/pages/lossPrevention/dev/investigate/cashier/utils/when";
import type { ExceptionLine } from "@/api/exceptionLines";
import type { InvestigationData } from "@/pages/lossPrevention/dev/investigate/interfaces";

/*
 * The cashier investigation: the innocent readings first, then whether it is normal for them; never a he or a she,
 * and nothing that says what they did or why.
 */

let n = 0;
const line = (sale: number, over: Partial<ExceptionLine>): ExceptionLine => ({
  storeid: 27, store_name: "", store_number: "027", sale_type: "Voided", sale_date: "2026-11-20", line_number: ++n,
  terminal: 3, total_sales: 20, net_sales: 20, sale_id: `27-${sale}-3-11-20-2026`, product_code: "0283600123",
  product_description: "CIG CARTON KING", price_type: null, qty: 1, weight: null, is_discounted: false, is_coupon: false,
  total_rounded_tax: 0, cashier_number: 12, cashier_name: "Dana R.", sale_start_time: "190000", sale_end_time: null, ...over,
});

// Dana: 15 voids this week against 1 in each usual week; colleagues ring 10.
const week = [
  ...Array.from({ length: 15 }, (_v, i) => line(100 + i, { sale_start_time: `${18 + (i % 3)}${String(i * 3).padStart(2, "0")}00` })),
  ...Array.from({ length: 10 }, (_v, i) => line(300 + i, { cashier_number: 20, cashier_name: "Kim P.", terminal: 1, sale_id: `27-${300 + i}-1-11-18-2026`, sale_date: "2026-11-18" })),
];
const usual = [
  line(900, { sale_date: "2026-11-06", sale_id: "27-900-3-11-6-2026" }),
  line(901, { sale_date: "2026-11-13", sale_id: "27-901-3-11-13-2026" }),
  ...Array.from({ length: 10 }, (_v, i) => line(950 + i, { cashier_number: 20, sale_date: "2026-11-05", sale_id: `27-${950 + i}-1-11-5-2026`, terminal: 1 })),
];
const data: InvestigationData = {
  type: "Voided",
  metric: "amount",
  mine: sideOf(27, "027 - IGA GLASGOW KY", week, usual, [], "Voided"),
  theirs: sideOf(27, "027 - IGA GLASGOW KY", week, usual, [], "Voided"),
  weekStart: "2026-11-16",
  usualStart: "2026-11-02",
};

describe("LP Investigate's cashier steps", () => {
  const f = cashierFacts(data, "12", "Dana R.", []);

  it("checks the innocent readings first, then whether it is normal for them", () => {
    const s = cashierSummary(f);
    expect((s.checks ?? []).map((c) => c.q)).toEqual([
      "Really theirs?",
      "New or in training?",
      "Enough to go on?",
      "Normal for them?",
      "Against their colleagues?",
      "Money out near them?",
    ]);
    const normal = s.checks!.find((c) => c.q === "Normal for them?")!;
    expect(normal).toMatchObject({ a: "No | $300.00 vs $20.00 their usual", state: "look" });
    expect(s.claim).toBe("Dana R.’s voids are above their own usual this week.");
    // Kim P. rang 10, the only other cashier: Dana's 15 is the most, but not three times the middle.
    expect(s.checks!.find((q) => q.q === "Against their colleagues?")).toMatchObject({ a: "Most | 15 vs 10 the middle cashier", state: "clear" });
  });

  it("sets them against the store's middle cashier, a cashier with none counting as none", () => {
    const quiet = [...week, ...["30", "31", "32"].map((k, i) => line(400 + i, { cashier_number: Number(k), cashier_name: `Quiet ${i}`, sale_type: "Tender", total_sales: 5 }))];
    const g = cashierFacts({ ...data, mine: sideOf(27, "027 - IGA GLASGOW KY", quiet, usual, [], "Voided") }, "12", "Dana R.", []);
    // Others: Kim 10 and three with none, so the middle is 0.
    expect(g.middle).toBe(0);
    const check = cashierSummary(g).checks!.find((q) => q.q === "Against their colleagues?");
    expect(check).toMatchObject({ a: "Most | 15 vs 0 the middle cashier", state: "look" });
  });

  const factsFor = (type: string, metric: "amount" | "qty", lines: ExceptionLine[]) => {
    const side = sideOf(27, "027 - IGA GLASGOW KY", lines, [], [], type);
    return cashierFacts({ ...data, type, metric, mine: side, theirs: side }, "12", "Dana R.", []);
  };

  it("does not call a far bigger week near their usual because it is only a few receipts", () => {
    const side = sideOf(27, "027 - IGA GLASGOW KY", [line(1, { total_sales: 743 }), line(2, { total_sales: 110 })], [line(900, { total_sales: 14, sale_date: "2026-11-06" })], [], "Voided");
    const s = cashierSummary(cashierFacts({ ...data, mine: side, theirs: side }, "12", "Dana R.", []));
    expect(s.checks!.find((c) => c.q === "Normal for them?")).toMatchObject({ a: "No | $853.00 vs $7.00 their usual", state: "look" });
    expect(s.claim).toBe("Dana R.’s voids are above their own usual this week, on only 2 voids.");
  });

  it("does not flag a person over a couple of dollars, or call it near their usual", () => {
    const side = sideOf(27, "027 - IGA GLASGOW KY", [line(1, { total_sales: 6 })], [line(900, { total_sales: 4, sale_date: "2026-11-06" })], [], "Voided");
    const s = cashierSummary(cashierFacts({ ...data, mine: side, theirs: side }, "12", "Dana R.", []));
    expect(s.checks!.find((c) => c.q === "Normal for them?")).toMatchObject({ a: "Too little to tell | $6.00 vs $2.00 their usual", state: "clear" });
    expect(s.claim).toBe("Dana R. rang 1 void this week, too little to set against their usual.");
  });

  it("lists a refund once, with its money once, however many voids it came after", () => {
    const g = factsFor("Voided", "amount", [
      line(1, { sale_start_time: "190000" }),
      line(2, { sale_start_time: "190200" }),
      line(3, { sale_start_time: "190400" }),
      line(4, { sale_type: "Refunded", total_sales: -30, sale_start_time: "190600" }),
      line(4, { sale_type: "Tender", total_sales: -30, sale_start_time: "190600" }),
    ]);
    const w = cashierWhat(g);
    expect(w.rows.find((r) => r.key === "refunds")).toMatchObject({ share: "1 refund", fig: "$30.00" });
    expect(w.slides.find((s) => s.key === "refunds")?.claim).toBe("1 refund came right after their voids");
  });

  it("says a No Sale was beside a void when it was", () => {
    const g = factsFor("No Sale", "qty", [
      line(1, { sale_type: "Tender", sale_start_time: "080000" }),
      line(2, { sale_start_time: "120000" }),
      line(3, { sale_type: "No Sale", total_sales: 0, sale_start_time: "120100" }),
      line(4, { sale_type: "Tender", sale_start_time: "200000" }),
    ]);
    expect(cashierSummary(g).checks!.find((c) => c.q === "Beside a void?")).toMatchObject({ a: "Yes | 1 time", state: "look" });
  });

  it("counts a void with both a discount and a coupon once, and says so when that is all that stands out", () => {
    const g = factsFor("Voided", "amount", [line(1, { is_discounted: true, is_coupon: true })]);
    const w = cashierWhat(g);
    expect(w.rows.find((r) => r.key === "discounts")?.share).toBe("1 receipt");
    expect(w.claim).toMatch(/discounts and coupons stand out\.$/i);
  });

  it("gives the windows' real share rather than calling it most", () => {
    const spread = Array.from({ length: 12 }, (_v, i) => line(500 + i, { sale_date: `2026-11-${16 + (i % 4)}`, sale_start_time: `${8 + i}0000`.padStart(6, "0") }));
    const run = [0, 1, 2].map((i) => line(600 + i, { sale_date: "2026-11-21", sale_start_time: `19${i}000` }));
    const when = cashierWhen(factsFor("Voided", "amount", [...spread, ...run]));
    expect(when).toMatchObject({ claim: "1 window holds 20% of their voids.", fig: "$60.00", figSub: "voided in 1 window | 3 receipts" });
    const boxes = when.slides[1].blocks[0];
    expect(boxes.kind === "pair" && boxes.boxes.map((b) => b.stats.map((s) => s.label))).toEqual(Array(2).fill(["Receipts", "Rung", "Money after", "No Sale beside"]));
  });

  it("marks a day, time, lane or item only when it stands out, and never reds a grey row", () => {
    // A week like their usual: one void on each of two days, as in both weeks before, on the lane the others use too.
    const days = (w: number[]) => w.map((d, i) => line(700 + d * 10 + i, { sale_date: `2026-11-${String(d).padStart(2, "0")}`, product_code: `0${d}`, product_description: `ITEM ${d}` }));
    const other = line(800, { cashier_number: 20, cashier_name: "Kim P." });
    const side = sideOf(27, "027 - IGA GLASGOW KY", [...days([16, 17]), other], days([2, 3, 9, 10]), [], "Voided");
    const quiet = cashierSummary(cashierFacts({ ...data, mine: side, theirs: side }, "12", "Dana R.", []));
    expect(quiet.rows.map((r) => [r.key, r.mark, r.figHot])).toEqual(["money", "days", "hours", "lane", "items"].map((k) => [k, "grey", false]));
    expect(JSON.stringify([quiet.slides.slice(1), quiet.lower])).not.toContain('"hot":true');

    expect(Object.fromEntries(cashierSummary(f).rows.map((r) => [r.key, r.mark]))).toEqual({ money: "grey", days: "red", hours: "red", lane: "red", items: "amber" });
  });

  it("never calls the cashier he or she", () => {
    const text = JSON.stringify([cashierSummary(f), cashierHandoff(f, [], "2026-11-22")]);
    expect(text).not.toMatch(/\b(her|hers|she|him|his|he)\b/i);
  });

  it("starts the hand-off with a coaching point for the evening stretch, its receipts in the export", () => {
    const h = cashierHandoff(f, [], "2026-11-22");
    expect(h.claim).toBe("A coaching conversation is the place to start.");
    const coaching = h.slides.find((s) => s.key === "coaching")!.blocks[0];
    const csv = coaching.kind === "table" ? coaching.actions?.[1].csv : undefined;
    expect(csv?.name).toBe("027_Dana-R_Voided_2026-11-22_coaching.csv");
    expect(csv?.rows.at(-1)?.[0]).toMatch(/never why or who is responsible/);
  });
});
