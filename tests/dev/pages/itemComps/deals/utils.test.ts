import { describe, expect, it } from "vitest";
import { dealItems } from "@/pages/itemComps/dev/deals/utils";
import { priceKind } from "@/pages/itemComps/dev/utils/priceTypes";
import type { CompRow } from "@/interfaces/itemComps";

const codes = { A: new Set(["a"]), B: new Set(["b"]), shared: 0 };
const row = (priceType: string, paid: number, units: number, over: Partial<CompRow> = {}): CompRow => ({
  code: "a",
  store: "1|001",
  priceType,
  posted: 9.99,
  paid,
  vendorId: "",
  vendorName: "",
  units,
  sales: paid * units,
  costed: paid * units,
  cogs: 7 * units,
  ...over,
});
const one = (...rows: CompRow[]) => dealItems(rows, codes, {}, null)[0];

describe("price types", () => {
  it("knows each client's words for regular and for a deal", () => {
    expect(["REG", "Regular"].map(priceKind)).toEqual(["regular", "regular"]);
    expect(["SALE", "Sale", "TPR", "STOR", "Managers Special", "Sale Override"].map(priceKind)).toEqual(Array(6).fill("deal"));
    expect(["COST", "Discontinued", ""].map(priceKind)).toEqual(Array(3).fill("other"));
  });
});

describe("an item's prices", () => {
  it("has a row for each price, how far under regular it was, and its profit", () => {
    const item = one(row("REG", 9.99, 40), row("SALE", 5, 410));
    expect(item.prices.map((p) => [p.price, p.type])).toEqual([[9.99, "Regular"], [5, "Sale"]]);
    expect(Math.round(item.prices[1].off!)).toBe(50);
    expect(item.prices[1].costed - item.prices[1].cogs).toBeCloseTo(-820);
    expect(item.deal.units).toBe(410);
  });

  it("takes prices a cent or two apart as one, but never two price types", () => {
    expect(one(row("SALE", 4.99, 5), row("SALE", 5, 50), row("SALE", 5.01, 5)).prices).toMatchObject([{ price: 5, units: 60 }]);
    expect(one(row("SALE", 5, 5), row("TPR", 5, 5)).prices).toHaveLength(2);
  });

  it("raises the price on file at a store that adds 10% at the register", () => {
    const item = one(row("REG", 11, 10, { posted: 10 }), row("SALE", 5.5, 10, { posted: 10 }));
    expect(item.regular?.price).toBe(11);
    expect(Math.round(item.prices[1].off!)).toBe(50);
  });

  it("takes Food Giant's regular price from its Regular sales, and leaves it blank with none", () => {
    const item = one(row("Regular", 8, 10, { posted: 8 }), row("Sale", 6, 10, { posted: 6 }));
    expect(item.regular?.price).toBe(8);
    expect(Math.round(item.prices[1].off!)).toBe(25);
    const unknown = one(row("Sale", 6, 10, { posted: 6 }));
    expect(unknown.regular).toBeNull();
    expect(unknown.prices[0].off).toBeNull();
  });

  it("has no cost to show when none is recorded", () => {
    expect(one(row("SALE", 5, 10, { costed: 0, cogs: 0 }))).toMatchObject({ cost: null, costed: 0 });
  });
});
