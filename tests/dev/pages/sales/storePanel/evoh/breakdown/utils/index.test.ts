import { describe, expect, it } from "vitest";
import { bandBars, breakdownHead, costAbovePrice, deptAverages, deptBars, marginLines, runningOut, slowest, valueLines } from "@/pages/sales/dev/storePanel/evoh/breakdown/utils";
import { evohRow, evohTotals, pickRows } from "@/pages/sales/dev/storePanel/evoh/utils";

/* What each card's slide-out says, worked out from the rows behind the card. */

const row = (code: string, dept: string, cost: number, price: number, received: number, sold: number, weighed = false) =>
  evohRow(
    {
      code, name: `Item ${code}`, subDeptId: 1, subDeptName: dept, units: 10, pounds: weighed ? 10 : 0,
      net: price * 10, cogs: cost * 10, costed: cost ? 10 : 0, vendors: [],
    },
    { weighed, movement: { days: 14, start: "", received, sold, net: 0, deliveries: 1 } },
  );
const rows = [
  row("1", "Grocery", 2, 3, 100, 30),
  row("2", "Grocery", 4, 5, 50, 40),
  row("3", "Meat", 3, 6, 80, 60, true),
  row("4", "Meat", 10, 12, 8, 1),
  row("5", "Grocery", 2, 4, 20, 26),
  row("6", "Cigarettes", 100, 10, 0, 14),
  row("7", "Dairy", 1, 2, 30, 30),
];
const dollars = (text: string) => Number(text.replace("−", "-").replace(/[$,+]/g, ""));

describe("the sums", () => {
  it("adds the lines up to the value on hand", () => {
    const lines = valueLines(evohTotals(rows));
    expect(lines.map((l) => l.value)).toEqual(["$790.00", "−$492.00", "+$12.00", "$310.00"]);
    expect(lines[2].label).toBe("Add back negative, 1 item");
  });

  it("still adds up to the cent when every item's cost has a long tail", () => {
    const odd = [row("1", "A", 1.111, 2, 7, 2), row("2", "A", 0.3333, 1, 11, 4), row("3", "A", 2.7777, 3, 5, 9)];
    const [received, sold, back, total] = valueLines(evohTotals(odd)).map((l) => dollars(l.value));
    expect(received + sold + back).toBeCloseTo(total, 6);
  });

  it("takes the cost from the sold price for the margin on hand", () => {
    const lines = marginLines(evohTotals(rows));
    expect(lines.map((l) => l.value)).toEqual(["$464.00", "−$310.00", "$154.00"]);
    expect(lines[2].label).toBe("= Margin on hand, 33.2%");
  });

  it("heads each slide-out with its own figures, and says when nothing came in", () => {
    const t = evohTotals(rows);
    expect(breakdownHead("value", t).sub).toBe("$310.00 at cost | $464.00 at avg sold price");
    expect(breakdownHead("averages", t).sub).toBe("4 items in stock");
    expect(breakdownHead("sellThrough", t).sub).toBe("62.3% sold of what came in, over 14 days");
    expect(breakdownHead("sellThrough", evohTotals([rows[5]])).sub).toBe("Nothing came in over the 14 days");
  });
});

describe("by sub dept", () => {
  it("puts the biggest value first, on the longest bar", () => {
    const bars = deptBars(pickRows(rows, "left"));
    expect(bars.map((b) => [b.label, b.items, b.value])).toEqual([["Grocery", 2, 180], ["Meat", 2, 130]]);
    expect(bars[0].width).toBe(100);
    expect(deptBars(pickRows(rows, "none"))).toMatchObject([{ label: "Cigarettes", items: 1, value: -1400, width: 100 }]);
  });

  it("averages each one over what is in stock, its pounds on their own line", () => {
    const depts = deptAverages(rows);
    expect(depts.map((d) => d.label)).toEqual(["Grocery", "Meat", "Meat, lb"]);
    expect(depts[0]).toMatchObject({ dept: "Grocery", cost: 180 / 80, count: 40, value: 90 });
    expect(depts[2]).toMatchObject({ dept: "Meat", cost: 3, price: 6, count: 20, value: 60 });
  });
});

describe("the bands and short lists", () => {
  it("counts every item with a receiver in one band, the bar by how many", () => {
    const bands = bandBars(rows);
    expect(bands.map((b) => b.items)).toEqual([2, 2, 1, 1]);
    expect(bands.map((b) => b.width)).toEqual([100, 100, 50, 50]);
  });

  it("names the items costing more than they sold for", () => {
    expect(costAbovePrice(rows)).toMatchObject([{ note: "Cost $100.00 | sold at $10.00", figure: "−$1,400.00", red: true }]);
    expect(costAbovePrice([row("8", "A", 0, 4, 9, 1)])).toEqual([]);
  });

  it("names what is barely moving by value, and what runs out first by days", () => {
    expect(slowest(rows).map((i) => [i.row.code, i.note])).toEqual([["1", "30% sold | 70 left"], ["4", "13% sold | 7 left"]]);
    const soon = runningOut(rows);
    expect(soon.map((i) => i.row.code)).toEqual(["2", "3", "1", "4"]);
    expect(soon[0]).toMatchObject({ note: "10 left | sells 2.9 a day", figure: "3.5 days left" });
  });

  it("names five at most", () => {
    const many = Array.from({ length: 9 }, (_, i) => row(String(i), "A", 1, 2, 100, 10 + i));
    expect(slowest(many)).toHaveLength(5);
    expect(runningOut(many)).toHaveLength(5);
  });
});
