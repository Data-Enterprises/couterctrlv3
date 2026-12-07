import { describe, expect, it } from "vitest";
import { sideOf } from "@/pages/lossPrevention/dev/investigate/utils/data";
import { cashierFacts } from "@/pages/lossPrevention/dev/investigate/cashier/utils/facts";
import { cashierSummary } from "@/pages/lossPrevention/dev/investigate/cashier/utils/summary";
import { cashierHandoff } from "@/pages/lossPrevention/dev/investigate/cashier/utils/handoff";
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

  it("never calls the cashier he or she", () => {
    const text = JSON.stringify([cashierSummary(f), cashierHandoff(f, [], "2026-11-22")]);
    expect(text).not.toMatch(/\b(her|hers|she|him|his|he)\b/i);
  });

  it("starts the hand-off with a coaching point for the evening stretch, its receipts in the export", () => {
    const h = cashierHandoff(f, [], "2026-11-22");
    expect(h.claim).toBe("A coaching conversation is the place to start.");
    const coaching = h.slides.find((s) => s.key === "coaching")!.blocks[0];
    const csv = coaching.kind === "table" ? coaching.actions?.[0].csv : undefined;
    expect(csv?.name).toBe("027_Dana-R_Voided_2026-11-22_coaching.csv");
    expect(csv?.rows.at(-1)?.[0]).toMatch(/never why or who is responsible/);
  });
});
