import { describe, expect, it } from "vitest";
import { basketFigures, cartGroups, CHARTS, measured } from "@/pages/itemComps/dev/baskets/utils";
import type { BasketSums } from "@/pages/itemComps/dev/interfaces";

const names = { A: "Coke", B: "Pepsi" };
const none = { carts: 0, items: 0, spend: 0, small: 0 };
const sums: BasketSums = {
  A: {
    all: { carts: 100, items: 1000, spend: 6000, small: 20 },
    deal: { carts: 60, items: 720, spend: 3960, small: 6 },
    regular: { carts: 40, items: 280, spend: 2000, small: 14 },
  },
  B: { all: { ...none, carts: 10, spend: 300 }, deal: none, regular: { ...none, carts: 10, spend: 300 } },
  both: 3,
};

describe("baskets", () => {
  it("says how many carts each list was in, and what a deal did to the spend", () => {
    const figures = basketFigures(sums, names);
    expect(figures.map((f) => f.value)).toEqual(["100", "10", "+$16.00", "—"]);
    expect(figures[0].sub).toBe("60% on deal | $60.00 average");
    expect(figures[2].sub).toBe("32% more than Coke regular carts");
    expect(figures[3].sub).toBe("No deal carts");
  });

  it("averages over the carts, with a dash where there are none", () => {
    const [deal, , pepsiDeal] = cartGroups(sums, names);
    expect(CHARTS.map((m) => measured(m, deal.sums))).toEqual(["$66.00", "12.0", "10.0%"]);
    expect(CHARTS.map((m) => measured(m, pepsiDeal.sums))).toEqual(["—", "—", "—"]);
  });
});
