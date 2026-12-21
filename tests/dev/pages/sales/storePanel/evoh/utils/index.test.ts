import { EMPTY_EVOH_VIEW } from "@/pages/sales/dev/storePanel/evoh/utils/view";
import { describe, expect, it } from "vitest";
import { columnHeights, evohRow, evohTotals, filterEvoh, isFiltered, pickRows, scopeLabel, slideOrder, weekItems } from "@/pages/sales/dev/storePanel/evoh/utils";
import type { ItemMovement } from "@/pages/sales/dev/storePanel/interfaces";
import type { RecapItem } from "@/pages/sales/dev/storePanel/summary/interfaces";

/* Received and sold over 14 days, valued at the searched week's cost. */

const item = (code: string, over: Partial<RecapItem> = {}): RecapItem => ({
  code, name: `Item ${code}`, subDeptId: 1, subDeptName: "Grocery",
  units: 10, pounds: 0, net: 100, cogs: 0, costed: 0, vendors: [], ...over,
});
const moved = (received: number, sold: number, weighed = false): ItemMovement => ({
  movement: { days: 14, start: "2026-11-29", received, sold, net: received - sold, deliveries: 1 },
  weighed,
});
/** An item costing `cost` a unit and selling for `price`. */
const priced = (code: string, cost: number, price: number, over: Partial<RecapItem> = {}) =>
  item(code, { net: price * 10, cogs: cost * 10, costed: cost ? 10 : 0, ...over });

const coffee = evohRow(priced("1", 9.84, 13.99), moved(288, 176));
const sugar = evohRow(priced("2", 2.46, 3.49), moved(160, 214));
const flour = evohRow(priced("3", 2.18, 3.29), moved(0, 66));
const granola = evohRow(priced("4", 0, 4.79), moved(72, 38));
const ribeye = evohRow(
  item("5", { subDeptName: "Meat", units: 4, pounds: 10, net: 139.9, cogs: 98.7, costed: 10 }),
  moved(186.4, 121.9, true),
);
const gum = evohRow(priced("6", 1, 2), moved(24, 24));
const rows = [coffee, sugar, flour, granola, ribeye, gum];

describe("an item's estimated value on hand", () => {
  it("is what it received less what it sold, at its cost", () => {
    expect(coffee).toMatchObject({ count: 112, flag: "left", noCost: false, weighed: false });
    expect(coffee.value).toBeCloseTo(1102.08);
    expect(coffee.priceValue).toBeCloseTo(1566.88);
    expect(coffee.sellThru).toBeCloseTo(61.1, 1);
  });

  it("goes below zero when more sold than was received", () => {
    expect(sugar).toMatchObject({ count: -54, flag: "neg" });
    expect(sugar.value).toBeCloseTo(-132.84);
  });

  it("has no sell-through when nothing was received", () => {
    expect(flour).toMatchObject({ count: -66, flag: "none", sellThru: null });
    expect(evohRow(priced("9", 1, 2), undefined)).toMatchObject({ received: 0, sold: 0, count: 0, flag: "none" });
  });

  it("uses the average sold price when there is no cost on file", () => {
    expect(granola).toMatchObject({ noCost: true });
    expect(granola.cost).toBeCloseTo(4.79);
    expect(granola.value).toBeCloseTo(162.86);
  });

  it("values a weighed item by the pound", () => {
    expect(ribeye).toMatchObject({ weighed: true, count: 64.5 });
    expect(ribeye.cost).toBeCloseTo(9.87);
    expect(ribeye.price).toBeCloseTo(13.99);
  });

  it("keeps a weight to the thousandth, and units to a tenth", () => {
    expect(evohRow(item("8", { pounds: 1 }), moved(20.255, 4.13, true)).count).toBe(16.125);
    expect(evohRow(item("8"), moved(20.255, 4.13)).count).toBe(16.1);
  });
});

describe("the week's items", () => {
  it("adds an item's days together under one code, named by its biggest day", () => {
    const week = weekItems([
      { date: "2026-12-06", items: [item("7", { name: "SODA", net: 5, units: 2, cogs: 2, costed: 2 })] },
      { date: "2026-12-07", items: [item("7.0", { name: "Soda 12 oz", net: 9, units: 3, cogs: 3, costed: 3 }), item("8")] },
    ]);
    expect(week.map((i) => i.code)).toEqual(["7", "8"]);
    expect(week[0]).toMatchObject({ name: "Soda 12 oz", units: 5, net: 14, cogs: 5, costed: 5 });
  });
});

describe("what the grid shows comes to", () => {
  it("adds up: received less sold, plus the negative items, is the value on hand", () => {
    const t = evohTotals(rows);
    expect(t.received - t.sold - t.negative.value).toBeCloseTo(t.value);
    expect(t.value).toBeCloseTo(1102.08 + 162.86 + 64.5 * 9.87);
    expect(t.negative.items).toBe(1);
    expect(t.negative.value).toBeCloseTo(-132.84);
    expect(t.noReceiver.items).toBe(1);
    expect(t.noReceiver.value).toBeCloseTo(-143.88);
  });

  it("measures sell-through over the items with a receiver only", () => {
    const t = evohTotals(rows);
    expect(t.sellThru).toBeCloseTo(evohTotals(rows.filter((r) => r !== flour)).sellThru!);
    expect([t.under50.items, t.under100.items, t.over.items]).toEqual([0, 3, 2]);
  });

  it("values nothing that has no receiver, even when returns put its count above zero", () => {
    const returned = evohRow(priced("8", 5, 9), moved(0, -2));
    expect(returned).toMatchObject({ count: 2, flag: "none" });
    expect(evohTotals([coffee, returned]).value).toBeCloseTo(1102.08);
    expect(pickRows([coffee, returned], "left")).toEqual([coffee]);
  });

  it("averages what is on hand, units and pounds apart, with no-cost items left out of the cost", () => {
    const { averages } = evohTotals(rows);
    expect(averages.items).toBe(3);
    expect(averages.cost.unit).toBeCloseTo(9.84);
    expect(averages.cost.pound).toBeCloseTo(9.87);
    expect(averages.price.unit).toBeCloseTo((112 * 13.99 + 34 * 4.79) / 146);
    expect(averages.inventory).toEqual({ unit: 73, pound: 64.5 });
    expect(averages.value).toBeCloseTo((1102.08 + 162.86 + 64.5 * 9.87) / 3);
  });

  it("has nothing to average or divide when nothing is left or received", () => {
    const t = evohTotals([flour]);
    expect(t).toMatchObject({ value: 0, sellThru: null });
    expect(t.averages).toEqual({
      items: 0, value: null,
      cost: { unit: null, pound: null }, price: { unit: null, pound: null }, inventory: { unit: null, pound: null },
    });
  });
});

describe("narrowing the grid", () => {
  const codes = (pick: Parameters<typeof pickRows>[1]) => pickRows(rows, pick).map((r) => r.code);

  it("keeps each slide to its own items", () => {
    expect(codes("all")).toHaveLength(6);
    expect(codes("left")).toEqual(["1", "4", "5"]);
    expect(codes("neg")).toEqual(["2"]);
    expect(codes("none")).toEqual(["3"]);
    expect(codes("cost")).toEqual(["4"]);
  });

  it("puts every item in exactly one sell-through band", () => {
    const bands = (["under50", "under100", "out", "neg", "none"] as const).map(codes);
    expect(bands.flat().sort()).toEqual(["1", "2", "3", "4", "5", "6"]);
    expect(bands[2]).toEqual(["6"]);
  });

  it("orders a slide by its biggest values, over or under", () => {
    expect(slideOrder(rows, "all").map((r) => r.code)).toEqual(["1", "5", "4", "3", "2", "6"]);
    expect(slideOrder(pickRows(rows, "left"), "left").map((r) => r.code)).toEqual(["1", "5", "4"]);
  });

  it("says what the grid is narrowed to", () => {
    expect(scopeLabel(EMPTY_EVOH_VIEW)).toBe("All items");
    expect(scopeLabel({ upc: " 41 ", name: " corn ", depts: ["Grocery"], pick: "neg" })).toContain('"corn", UPC 41');
    expect(scopeLabel({ ...EMPTY_EVOH_VIEW, depts: ["Grocery", "Meat"], pick: "under50" })).toBe("2 sub depts, Under 50% sold");
  });

  it("counts a slide as whole, and a band or a column filter as narrowed", () => {
    expect(isFiltered({ ...EMPTY_EVOH_VIEW, pick: "neg" })).toBe(false);
    expect(isFiltered({ ...EMPTY_EVOH_VIEW, pick: "under50" })).toBe(true);
    expect(isFiltered({ ...EMPTY_EVOH_VIEW, upc: "4" })).toBe(true);
  });

  it("draws an opened item's columns on one scale, the gap closing the difference", () => {
    const over = columnHeights(sugar);
    expect(over.sold + over.gap).toBeCloseTo(100);
    expect(columnHeights(flour)).toEqual({ received: 0, sold: 0, gap: 100 });
    expect(columnHeights(coffee).received).toBe(100);
  });

  it("finds by name or UPC, within the sub depts picked", () => {
    const left = (at: Partial<typeof EMPTY_EVOH_VIEW>) =>
      filterEvoh(rows, { ...EMPTY_EVOH_VIEW, ...at }).map((r) => r.code);
    expect(left({ name: "item 2" })).toEqual(["2"]);
    expect(left({ upc: "3" })).toEqual(["3"]);
    expect(left({ depts: ["Meat"] })).toEqual(["5"]);
    expect(left({ upc: "2", depts: ["Meat"] })).toEqual([]);
  });
});
