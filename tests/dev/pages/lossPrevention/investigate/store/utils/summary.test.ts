import { describe, expect, it } from "vitest";
import { sideOf } from "@/pages/lossPrevention/dev/investigate/utils/data";
import { storeFacts } from "@/pages/lossPrevention/dev/investigate/store/utils/facts";
import { storeSummary } from "@/pages/lossPrevention/dev/investigate/store/utils/summary";
import { storeWhere } from "@/pages/lossPrevention/dev/investigate/store/utils/where";
import { storeReceipts } from "@/pages/lossPrevention/dev/investigate/store/utils/receipts";
import { storeHandoff } from "@/pages/lossPrevention/dev/investigate/store/utils/handoff";
import type { ExceptionLine } from "@/api/exceptionLines";
import type { InvestigationData } from "@/pages/lossPrevention/dev/investigate/interfaces";

/*
 * The store investigation: the gap split exactly into more and bigger, the checks worded as where to look, the
 * cashiers it concentrates on named only at this store, and a hand-off list for each owner.
 */

let n = 0;
const line = (store: number, sale: number, over: Partial<ExceptionLine>): ExceptionLine => ({
  storeid: store, store_name: "", store_number: String(store), sale_type: "Voided", sale_date: "2026-11-20", line_number: ++n,
  terminal: 3, total_sales: 10, net_sales: 10, sale_id: `${store}-${sale}-3-11-20-2026`, product_code: "0283600123",
  product_description: "CIG CARTON KING", price_type: null, qty: 1, weight: null, is_discounted: false, is_coupon: false,
  total_rounded_tax: 0, cashier_number: 12, cashier_name: "Dana R.", sale_start_time: "190000", sale_end_time: null, ...over,
});

// 027: 30 voids of $20, 24 by two cashiers on Friday evening; 015: 20 voids of $10, spread over five cashiers.
const mineWeek = [
  ...Array.from({ length: 12 }, (_v, i) => line(27, 100 + i, { total_sales: 20, cashier_number: 12, cashier_name: "Dana R." })),
  ...Array.from({ length: 12 }, (_v, i) => line(27, 200 + i, { total_sales: 20, cashier_number: 14, cashier_name: "Marcus T." })),
  ...Array.from({ length: 6 }, (_v, i) => line(27, 300 + i, { total_sales: 20, cashier_number: 20 + i, cashier_name: `Cashier ${i}`, sale_start_time: "100000", terminal: 1, sale_id: `27-${300 + i}-1-11-18-2026`, sale_date: "2026-11-18" })),
];
const theirsWeek = Array.from({ length: 20 }, (_v, i) =>
  line(15, 100 + i, { total_sales: 10, cashier_number: 30 + (i % 5), cashier_name: `Other ${i % 5}`, sale_start_time: `${10 + (i % 8)}0000`, sale_date: `2026-11-${16 + (i % 7)}`, sale_id: `15-${100 + i}-3-11-${16 + (i % 7)}-2026` }),
);
const usualLine = (store: number, i: number) =>
  line(store, 900 + i, { total_sales: 10, sale_date: `2026-11-0${2 + (i % 7)}`, sale_id: `${store}-${900 + i}-3-11-0${2 + (i % 7)}-2026`, cashier_number: 40 + (i % 6) });

const data: InvestigationData = {
  type: "Voided",
  metric: "amount",
  mine: sideOf(27, "027 - IGA GLASGOW KY", mineWeek, Array.from({ length: 20 }, (_v, i) => usualLine(27, i)), [], "Voided"),
  theirs: sideOf(15, "015 - IGA HODGENVILLE KY", theirsWeek, Array.from({ length: 20 }, (_v, i) => usualLine(15, i)), [], "Voided"),
  weekStart: "2026-11-16",
  usualStart: "2026-11-02",
};
const inputs = { reported: 600, read: 600, rateMine: 3.59, rateTheirs: 1.15, rateText: (r: number | null) => `${r}%`, rateLabel: "of sales" };

describe("LP Investigate's store steps", () => {
  it("never treats a self-checkout station as a cashier", () => {
    const sco = sideOf(484, "484", Array.from({ length: 25 }, (_v, i) => line(484, 100 + i, { cashier_name: `SCO ${1 + (i % 2)}`, cashier_number: 90 + (i % 2) })), [], [], "Voided");
    const g = storeFacts({ ...data, mine: sco });
    expect(g.cashiersA).toEqual([]);
    expect(g.concentrated).toBe(false);
    expect(storeWhere(g).rows.find((r) => r.key === "cashiers")?.detail).toBe("self-checkout lanes only");
    expect(storeSummary(g, inputs).checks?.find((c) => c.q === "Enough to go on?")?.a).toBe("Yes | 25 voids, 1 lane");
  });

  const f = storeFacts(data);

  it("splits the gap exactly into more voids and bigger voids", () => {
    // $600 against $200: 10 more at $10 is $100, and 30 voids $10 bigger is $300... the two add to the gap.
    expect(f.gap).toBe(400);
    expect(f.more + f.bigger).toBeCloseTo(400);
    expect(f.bigger).toBe(300);
  });

  it("says it holds and is not just a busier store, and words each check as where to look", () => {
    const s = storeSummary(f, inputs);
    expect(s.verdict).toBe("holds");
    expect(s.claim).toBe("027 rang more voids than 015, and it is not just a busier store.");
    expect(s.fig).toBe("+$400.00");
    const q = Object.fromEntries((s.checks ?? []).map((c) => [c.q, c]));
    expect(q["Just a busier store?"]).toMatchObject({ a: "No | 3.59% vs 1.15% of sales", state: "look" });
    expect(q["Enough to go on?"]).toMatchObject({ a: "Yes | 30 voids, 8 cashiers", state: "clear" });
    expect(q["More often, or bigger?"].a).toBe("Bigger | $20.00 vs $10.00 each");
    expect(q["Spread, or concentrated?"].a).toBe("Concentrated | 2 cashiers ring 80%");
    expect(s.rows[0].key).toBe("bigger");
  });

  it("shows nothing in red when this store rang less than the other", () => {
    const s = storeSummary(storeFacts({ ...data, mine: data.theirs, theirs: data.mine }), inputs);
    expect(s.rows.map((r) => [r.mark, r.figHot])).toEqual([["grey", false], ["grey", false]]);
    expect(JSON.stringify(s.lower[1])).not.toContain('"hot":true');
  });

  it("does not hold when the lines disagree with the weekly totals", () => {
    expect(storeSummary(f, { ...inputs, reported: 900 }).verdict).toBe("doesnt");
  });

  it("holds when the only difference is what the investigation leaves out: training, and No Sales that open a day", () => {
    // 40 rung and 40 read; the figures count fewer, which is not a disagreement.
    expect(f.sizeA).toBe(600);
    expect(storeSummary(f, { ...inputs, reported: 800, read: 800 }).verdict).toBe("holds");
  });

  it("names the pricing list for the type investigated", () => {
    const refunds = (store: number, count: number) => Array.from({ length: count }, (_v, i) => line(store, 100 + i, { sale_type: "Refunded", total_sales: -5 }));
    const g = storeFacts({ ...data, type: "Refunded", mine: sideOf(27, "027", refunds(27, 8), [], [], "Refunded"), theirs: sideOf(15, "015", refunds(15, 1), [], [], "Refunded") });
    const table = storeHandoff(g, [], "2026-11-22").slides.find((s) => s.key === "pricing")!.blocks[0];
    expect(table.kind === "table" && table.head).toEqual(["Item", "UPC", "Refunded", "At 015", "Overrides"]);
  });

  it("sets a window against the other store on the same four figures a cashier's window has", () => {
    const boxes = storeReceipts(f).slides[1].blocks[0];
    expect(boxes.kind === "pair" && boxes.boxes.map((b) => b.stats.map((s) => s.label))).toEqual(Array(2).fill(["Receipts", "Rung", "Money after", "No Sale beside"]));
  });

  it("names this store's two cashiers on Where, and never the other store's", () => {
    const w = storeWhere(f);
    const cashiers = w.slides.find((s) => s.key === "cashiers")!;
    const text = JSON.stringify(cashiers);
    expect(text).toContain("Dana R.");
    expect(text).toContain("Marcus T.");
    expect(text).not.toContain("Other 0");
    expect(text).toContain("Top cashier");
  });

  it("puts every price override on the Pricing list", () => {
    const withOverride = sideOf(27, "027 - IGA GLASGOW KY", [...mineWeek, line(27, 999, { sale_type: "Modified", product_code: "0011", product_description: "CHICKEN BROTH", total_sales: 1.1 })], [], [], "Voided");
    const h = storeHandoff(storeFacts({ ...data, mine: withOverride }), [], "2026-11-22");
    const table = h.slides.find((s) => s.key === "pricing")!.blocks[0];
    const rows = table.kind === "table" ? table.rows.map((r) => r.cells.map((c) => (typeof c === "string" ? c : c.t))) : [];
    expect(rows).toContainEqual(["CHICKEN BROTH", "0011", "—", "0", "1"]);
    // The carton is voided here 30 times against 20 at 015: not twice as often, so not on the list.
    expect(rows.map((r) => r[0])).not.toContain("CIG CARTON KING");
  });

  it("hands two cashier investigations to LP, with a CSV of the figures only", () => {
    const h = storeHandoff(f, [], "2026-11-22");
    expect(h.rows.find((r) => r.key === "cashiers")?.detail).toBe("2 cashier investigations to open");
    const table = h.slides.find((s) => s.key === "cashiers")!.blocks[0];
    expect(table.kind).toBe("table");
    const csv = table.kind === "table" ? table.actions?.[0].csv : undefined;
    expect(csv?.head).toEqual(["Cashier", "voids", "Share of the store's", "Week"]);
    expect(csv?.rows[0]).toEqual(["Dana R.", 12, "40%", "2026-11-22"]);
  });
});
