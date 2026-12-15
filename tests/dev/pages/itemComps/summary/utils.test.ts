import { describe, expect, it } from "vitest";
import { basketsCard, cardLines, dealsCard, moveFacts, tallest, vendorsCard } from "@/pages/itemComps/dev/summary/utils";
import { alongItems } from "@/pages/itemComps/dev/utils/along";
import { basketSums } from "@/pages/itemComps/dev/utils/carts";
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
  it("says what each list sold on deal across the 4 weeks, and how much of its sales that was", () => {
    const deal = (code: string, side: "A" | "B", sales: number, units: number, all = sum(0)) => ({ code, name: code, side, ...all, deal: sum(sales, units) }) as DealItem;
    const deals = [deal("up", "A", 80, 10, sum(150, 30)), deal("new", "A", 28, 20, sum(30, 30))];
    const before = { up: deal("up", "A", 40, 8, sum(100, 100)), down: deal("down", "B", 0, 0, sum(100)) };
    const card = dealsCard(deals, before, report, "sales", "in");
    expect(card.labels).toEqual({ second: "Share on deal", moved: "Share vs prior", top: "Biggest deal" });
    expect(card.sides.A).toEqual({
      value: "$108",
      change: { text: "+170.0%", up: true },
      was: "$40",
      second: { value: "60.0%", change: { text: "+21.9 pts", up: true } },
      top: { name: "up", value: "$80" },
      none: "No deals",
    });
    // Nothing on deal then or now is no change, and there is no percent on nothing.
    expect(card.sides.B).toMatchObject({ value: "$0", change: undefined, was: "$0", second: { value: "0.0%", change: { text: "0.0 pts", up: null } }, top: null });

    const units = dealsCard(deals, before, report, "qty", "in");
    expect(units.labels.second).toBe("Unit share on deal");
    expect(units.sides.A).toMatchObject({ value: "30", top: { name: "new", value: "20" } });
    // An item whose sales were mostly returned counts as it does on Deals.
    const returned = { ...report, items: [item("back", "A", 5, 0)] };
    expect(dealsCard([deal("back", "A", 30, 30, sum(30))], {}, returned, "sales", "in").sides.A.second?.value).toBe("100.0%");
  });

  it("waits for the prior weeks, and says when they didn't load", () => {
    const at = (prior: "loading" | "failed") => dealsCard([], {}, report, "sales", prior).sides.A;
    expect([at("loading").change, at("loading").second?.change]).toEqual(["loading", "loading"]);
    expect([at("failed").change, at("failed").was]).toEqual([undefined, "didn't load"]);
  });

  it("gives each list's average basket against the weeks before, and names what leans to it", () => {
    const carts = (n: number, spend: number) => ({ carts: n, items: n, spend, small: 0 });
    const list = (n: number, spend: number) => ({ all: carts(n, spend), deal: carts(0, 0), regular: carts(n, spend) });
    const part = (a: number, spend: number): CartPart => ({ store: "1", A: list(a, spend), B: list(1, 25), both: 1 });
    const sums = { now: basketSums([part(10, 400)]), prior: basketSums([part(8, 256)]) };
    const items = alongItems({ now: [{ store: "1", codes: ["x"], A: [5], B: [0] }], prior: [] }, sums, { x: "BREAD" });
    const card = basketsCard(sums, items, "in", "in");
    expect(card.labels).toEqual({ second: "Baskets", moved: "Baskets vs prior", top: "Bought with, leans most" });
    expect(card.sides.A).toMatchObject({
      value: "$40.00",
      change: { text: "+25.0%", up: true },
      was: "$32.00",
      second: { value: "10", change: { text: "+25.0%", up: true } },
      top: { name: "BREAD", value: "50.0 pts" },
    });
    // One basket is a figure, not an average.
    expect(card.sides.B).toMatchObject({ value: "—", second: { value: "1" }, top: null, none: "Nothing leans to it by a point" });
    // The figures don't wait for the weeks before or for Bought with.
    expect(basketsCard(sums, [], "loading", "loading").sides.A).toMatchObject({ value: "$40.00", change: "loading", top: "loading" });
    expect(basketsCard(sums, [], "failed", "failed").sides.A).toMatchObject({ was: "didn't load", top: null, none: "Bought with didn't load" });
  });

  it("adds each list's vendors up across the 4 weeks, against the weeks before", () => {
    const vendor = (name: string, sales: number, prior: number, lists: VendorSums["lists"]): VendorSums => ({ key: name, name, kind: "direct", sales, costed: 0, cogs: 0, prior: { sales: prior, costed: 0, cogs: 0 }, lists });
    const vendors = [vendor("North", 1500, 800, ["A"]), vendor("Other", 1000, 1000, []), vendor("South", 500, 200, ["A"])];
    expect(vendorsCard(vendors, "in").labels).toEqual({ second: "Vendor share", moved: "Share vs prior", top: "Largest" });
    expect(vendorsCard(vendors, "in").sides.A).toMatchObject({
      value: "$2,000",
      change: { text: "+100.0%", up: true },
      was: "$1,000",
      second: { value: "66.7%", change: { text: "+16.7 pts", up: true } },
      top: { name: "North", value: "$1,500" },
    });
    expect(vendorsCard(vendors, "in").sides.B).toEqual({ value: "—", top: null, none: "None deliver it direct" });
    expect(vendorsCard(vendors, "loading").sides.A.change).toBe("loading");
  });

  it("lays each card out as lines with a figure for each list, a dash where one has none", () => {
    const vendor = (name: string, sales: number, prior: number, lists: VendorSums["lists"]): VendorSums => ({ key: name, name, kind: "direct", sales, costed: 0, cogs: 0, prior: { sales: prior, costed: 0, cogs: 0 }, lists });
    const lines = cardLines(vendorsCard([vendor("North", 1500, 800, ["A"]), vendor("Other", 500, 500, [])], "in"));
    expect(lines.map((l) => [l.label, l.cells.A, l.cells.B])).toEqual([
      ["Vs prior", { text: "+87.5%", up: true }, null],
      ["Prior 4 weeks", { text: "$800", up: null }, null],
      ["Vendor share", { text: "75.0%", up: null }, null],
      ["Share vs prior", { text: "+13.5 pts", up: true }, null],
    ]);
    expect(cardLines(vendorsCard([vendor("North", 1500, 800, ["A"])], "loading")).map((l) => l.cells.A)).toEqual(["loading", "loading", { text: "100.0%", up: null }, "loading"]);
  });

  it("names the biggest gain and drop, and counts what came and went", () => {
    expect(moveFacts(items, "sales")).toMatchObject([
      { label: "Biggest gain", side: "A", name: "up", change: { text: "+$50", up: true } },
      { label: "Biggest drop", side: "B", name: "down", change: { text: "-$40", up: false } },
      { label: "New", name: "1 item", change: { text: "+$30", up: true } },
      { label: "Stopped", name: "2 items", change: { text: "-$25", up: false } },
    ]);
    // An item that sold the same is no gain.
    expect(moveFacts([item("same", "A", 10, 10)], "sales").map((f) => [f.name, f.change])).toEqual(Array(4).fill(["None", null]));
  });

  it("reads out the figures behind each fact, and names only the biggest of a long list", () => {
    const read = (list: CompItem[]) => moveFacts(list, "sales").map((f) => f.readout && [f.readout.title, ...f.readout.rows.map((r) => `${r.label} ${r.values[0].text}`)]);
    expect(read(items)).toEqual([
      ["up", "UPC up", "Last 4 weeks $150", "Prior 4 weeks $100", "Change +50.0%"],
      ["down", "UPC down", "Last 4 weeks $60", "Prior 4 weeks $100", "Change -40.0%"],
      ["Sold only in the last 4 weeks", "new $30"],
      ["Sold only in the prior 4 weeks", "gone $20", "gone2 $5"],
    ]);
    const many = [1, 2, 3, 4, 5, 6, 7].map((n) => item(`n${n}`, "A", n * 10, 0));
    expect(read(many)[2]).toEqual(["Sold only in the last 4 weeks", "n7 $70", "n6 $60", "n5 $50", "n4 $40", "n3 $30", "2 more $30"]);
    expect(read([])).toEqual(Array(4).fill(undefined));
  });

  it("draws both periods' weeks on one scale", () => {
    expect(tallest([...report.weeks.now, ...report.weeks.prior], "sales")).toBe(220);
  });
});
