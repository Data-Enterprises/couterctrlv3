import { describe, expect, it } from "vitest";
import { dealFigures, priceText } from "@/pages/itemComps/dev/deals/utils";
import { dealStores, dealWeeks } from "@/pages/itemComps/dev/deals/utils/detail";
import { dealItems } from "@/pages/itemComps/dev/utils/deals";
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

describe("an item on deal", () => {
  it("puts prices close to the best seller in one row, and says how far they run", () => {
    const item = one(row("SALE", 4.4, 600), row("SALE", 4.42, 300), row("SALE", 4.49, 50), row("SALE", 4.52, 60), row("SALE", 5.2, 100), row("REG", 9.99, 40));
    expect(item.prices.map((p) => [priceText(p), p.units])).toEqual([["$9.99", 40], ["$5.20", 100], ["$4.40 to $4.52", 1010]]);
    expect(item.prices[1].each).toBeCloseTo(-1.8);
  });

  it("sums the item up: units a week against before, the average deal, how much went on deal, profit", () => {
    const item = one(row("REG", 10, 25, { posted: 10 }), row("SALE", 5, 75, { posted: 10 }));
    const figures = dealFigures(item, 20, { now: "in", prior: "in" });
    expect(figures.map((f) => f.value)).toEqual(["25", "$5.00", "75%", "-$75"]);
    expect(figures.map((f) => f.sub)).toEqual(["vs prior 5", "50% below $10.00", "75 of 100 units", "before vendor funding"]);
    expect(figures[0].change).toEqual({ text: "+400.0%", up: true });
  });

  it("gives no change until the weeks before are in, and no one regular price when stores differ", () => {
    const item = one(row("SALE", 5, 10, { posted: 10 }), row("SALE", 5, 10, { posted: 8, store: "2|002" }));
    const [units, average] = dealFigures(item, 0, { now: "in", prior: "failed" });
    expect(units).toMatchObject({ sub: "Prior didn't load", change: undefined });
    expect(average).toMatchObject({ sub: "44% below regular", tip: "Regular price $8.00 to $10.00 across stores" });
  });
});

describe("the open item", () => {
  const days = [{ start: "2026-11-22", end: "2026-11-28" }, { start: "2026-11-29", end: "2026-12-05" }];

  it("splits each week into on deal and not, with the average price paid", () => {
    const weeks = {
      "2026-11-28": { codes: ["a"], rows: [row("REG", 10, 30, { posted: 10 }), row("TPR", 10, 10, { posted: 10 })] },
      "2026-12-05": { codes: ["a"], rows: [row("REG", 10, 10, { posted: 10 }), row("SALE", 5, 30, { posted: 10 }), row("SALE", 7, -3, { posted: 10 }), row("SALE", 5, 99, { code: "b" })] },
    };
    expect(dealWeeks(weeks, days, "a", null)).toEqual([
      { days: days[0], deal: 0, rest: 40, price: 10 },
      { days: days[1], deal: 30, rest: 10, price: 6.25 },
    ]);
    expect(dealWeeks(weeks, days, "a", "2|002").map((w) => [w.deal, w.rest, w.price])).toEqual([[0, 0, null], [0, 0, null]]);
  });

  it("lists every store that sold it, most on deal first", () => {
    const at = (store: string, posted = 10) => ({ store, posted });
    const rows = [row("REG", 10, 5, at("1")), row("SALE", 5, 20, at("2")), row("SALE", 6, 20, at("2")), row("SALE", 4, 50, at("3", 8))];
    expect(dealStores(rows, "a")).toEqual([
      { key: "3", deal: 50, price: 4, regular: 8 },
      { key: "2", deal: 40, price: 5.5, regular: 10 },
      { key: "1", deal: 0, price: null, regular: 10 },
    ]);
  });
});
