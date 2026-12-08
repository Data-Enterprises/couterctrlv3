import { describe, expect, it } from "vitest";
import { basketsCard, dealsCard, moveFacts, tallest, vendorsCard } from "@/pages/itemComps/dev/summary/utils";
import { basketSums } from "@/pages/itemComps/dev/utils/receipts";
import type { CartPart } from "@/interfaces/itemComps";
import type { CompItem, CompReport, DealItem, VendorSums } from "@/pages/itemComps/dev/interfaces";

const sum = (sales: number, units = sales) => ({ sales, units, costed: 0, cogs: 0 });
const item = (code: string, side: "A" | "B", now: number, prior: number): CompItem => ({ code, name: code, side, sums: { now: sum(now), prior: sum(prior) } });
const items = [item("up", "A", 150, 100), item("down", "B", 60, 100), item("new", "A", 30, 0), item("gone", "B", 0, 20), item("gone2", "A", 0, 5)];
const week = (A: number, B: number) => ({ days: { start: "2026-11-29", end: "2026-12-05" }, sums: { A: sum(A), B: sum(B) } });
const report: CompReport = {
  lists: { now: { A: sum(180, 60), B: sum(60) }, prior: { A: sum(105), B: sum(120) } },
  weeks: { now: [week(180, 60)], prior: [week(105, 220)] },
  items,
};

describe("Summary's cards", () => {
  it("says how much of each list went on deal, on the figure being shown", () => {
    const deal = (code: string, sales: number, units: number, all = sum(0)) => ({ code, name: code, side: "A", ...all, deal: sum(sales, units) }) as DealItem;
    const deals = [deal("up", 70, 10, sum(150, 30)), deal("new", 20, 20, sum(30, 30))];
    const card = dealsCard(deals, report, "sales");
    expect(card.hero).toEqual({ A: "50%", B: "0%" });
    expect(card.rows.map((r) => [r.values.A.text, r.values.B.text])).toEqual([["$90", "$0"], ["2 of 2", "0 of 1"]]);
    expect(card.tops).toEqual({ A: { name: "up", value: "$70" }, B: null });

    const units = dealsCard(deals, report, "qty");
    expect([units.hero.A, units.heroSub, units.tops.A]).toEqual(["50%", "of units were on deal", { name: "new", value: "20" }]);

    // $30 sold on deal and $25 came back at the regular price: Deals leaves the return out, so this does too.
    const returned = { ...report, items: [item("back", "A", 5, 0)] };
    expect(dealsCard([deal("back", 30, 30, sum(30))], returned, "sales").hero.A).toBe("100%");
  });

  it("sets each list's deal carts against its regular ones, and names what leans to it", () => {
    const carts = (n: number, spend: number) => ({ carts: n, items: n, spend, small: 0 });
    const part: CartPart = {
      store: "1",
      A: { all: carts(10, 400), deal: carts(5, 250), regular: carts(5, 150), codes: ["x"], counts: [5] },
      B: { all: carts(4, 100), deal: carts(0, 0), regular: carts(4, 100), codes: [], counts: [] },
      both: 1,
    };
    const card = basketsCard([part], basketSums([part]), { x: "BREAD" });
    expect(card.hero).toEqual({ A: "+$20.00", B: "—" });
    expect(card.rows.map((r) => r.values.A.text)).toEqual(["$40.00", "10"]);
    expect(card.tops).toEqual({ A: { name: "BREAD", value: "+50.0 pts" }, B: null });
  });

  it("adds each list's vendors up, with no change until the weeks before are in", () => {
    const vendor = (name: string, sales: number, lists: VendorSums["lists"]): VendorSums => ({ key: name, name, kind: "direct", sales, costed: 0, cogs: 0, prior: sales / 2, lists });
    const vendors = [vendor("North", 1500000, ["A"]), vendor("Other", 1000000, []), vendor("South", 500000, ["A"])];
    const card = vendorsCard(vendors, true);
    expect(card.hero).toEqual({ A: "$2M", B: "—" });
    expect(card.rows.map((r) => [r.values.A, r.values.B.text])).toEqual([[{ text: "+100.0%", up: true }, "—"], [{ text: "66.7%", up: null }, "—"]]);
    expect(card.tops).toEqual({ A: { name: "North", value: "$1.5M" }, B: null });
    expect(vendorsCard(vendors, false).rows[0].values.A.text).toBe("—");
  });

  it("names the biggest gain and drop, and counts what came and went", () => {
    expect(moveFacts(items, "sales")).toEqual([
      { label: "Biggest gain", side: "A", name: "up", change: { text: "+$50", up: true } },
      { label: "Biggest drop", side: "B", name: "down", change: { text: "-$40", up: false } },
      { label: "New", name: "1 item", change: { text: "+$30", up: true } },
      { label: "Stopped", name: "2 items", change: { text: "-$25", up: false } },
    ]);
    // An item that sold the same is no gain.
    expect(moveFacts([item("same", "A", 10, 10)], "sales").map((f) => [f.name, f.change])).toEqual(Array(4).fill(["None", null]));
  });

  it("draws both periods' weeks on one scale", () => {
    expect(tallest(report, "sales")).toBe(220);
  });
});
