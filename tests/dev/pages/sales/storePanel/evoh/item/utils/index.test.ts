import { describe, expect, it } from "vitest";
import { daysLeft, deptStanding, itemFacts, movementWeeks } from "@/pages/sales/dev/storePanel/evoh/item/utils";
import { evohRow } from "@/pages/sales/dev/storePanel/evoh/utils";

/* One item's slide-out: its weeks, its figures and its place in its sub dept. */

const row = (code: string, dept: string, cost: number, price: number, received: number, sold: number) =>
  evohRow(
    { code, name: code, subDeptId: 1, subDeptName: dept, units: 10, pounds: 0, net: price * 10, cogs: cost * 10, costed: cost ? 10 : 0, vendors: [] },
    { weighed: false, movement: { days: 14, start: "", received, sold, net: 0, deliveries: 1 } },
  );
const facts = (r: ReturnType<typeof row>) => Object.fromEntries(itemFacts(r).map((f) => [f.label, f.value]));

describe("an item's weeks", () => {
  const detail = {
    start: "2026-11-29",
    sold: [5, 0, 0, 0, 0, 0, 0, 2.1, 0, 0, 0, 0, 0, 3.1],
    net: [10, 0, 0, 0, 0, 0, 0, 6.3, 0, 0, 0, 0, 0, 12.4],
    receivers: [{ date: "2026-12-12", vendor: "B", qty: 4, cost: 1 }, { date: "2026-12-01", vendor: "A", qty: 20, cost: 1 }],
  };
  const weeks = movementWeeks(detail, false);

  it("puts the newest week and day first, named by their dates", () => {
    expect(weeks.map((w) => w.label)).toEqual(["Dec 6 – Dec 12", "Nov 29 – Dec 5"]);
    expect([weeks[0].days[0].label, weeks[0].days[6].label]).toEqual(["Sat, 12/12", "Sun, 12/6"]);
  });

  it("runs the count on from the week before, so it can start below zero", () => {
    expect(weeks[1].days.map((d) => d.count)).toEqual([15, 15, 15, 15, 15, -5, -5]);
    expect(weeks.map((w) => w.count)).toEqual([13.8, 15]);
    expect(weeks[0].days[0].count).toBe(13.8);
  });

  it("counts a weight to the thousandth", () => {
    const sold = detail.sold.map((n) => n / 1.6);
    expect(movementWeeks({ ...detail, sold }, true)[0].count).toBe(17.625);
    expect(movementWeeks({ ...detail, sold }, false)[0].count).toBe(17.6);
  });

  it("prices a line at what it sold for, and leaves it out when none sold", () => {
    expect(weeks[0].price).toBeCloseTo(18.7 / 5.2);
    expect(weeks[0].days[0].price).toBeCloseTo(4);
    expect(weeks[0].days[1].price).toBeNull();
  });
});

describe("an item's figures", () => {
  it("says how long the stock lasts, and nothing where there is no stock to count", () => {
    expect(daysLeft(row("1", "A", 1, 2, 56, 28))).toBe(14);
    expect(facts(row("1", "A", 1, 2, 28, 28))["Days left"]).toBe("0");
    expect(facts(row("1", "A", 1, 2, 20, 28))["Days left"]).toBe("—");
    expect(facts(row("1", "A", 1, 2, 0, 28))["Days left"]).toBe("—");
  });

  it("gives the margin on the sold price, and none without a cost", () => {
    expect(facts(row("1", "A", 9.84, 13.99, 9, 1)).Margin).toBe("29.7%");
    expect(facts(row("1", "A", 0, 13.99, 9, 1))).toMatchObject({ Margin: "—", "Cost each": "—" });
  });

  it("ranks it among its sub dept's items in stock only", () => {
    const rows = [row("1", "A", 1, 2, 30, 0), row("2", "A", 1, 2, 10, 0), row("3", "A", 1, 2, 5, 9), row("4", "B", 1, 2, 99, 0)];
    expect(deptStanding(rows[1], rows)).toEqual({ rank: 2, items: 2, value: 40, share: 25 });
    expect(deptStanding(rows[2], rows)).toBeNull();
  });
});
