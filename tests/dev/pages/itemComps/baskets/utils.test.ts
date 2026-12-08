import { describe, expect, it } from "vitest";
import { basketFigures, cartGroups } from "@/pages/itemComps/dev/baskets/utils";
import { measured, MEASURES } from "@/pages/itemComps/dev/utils/carts";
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
  it("says how many carts each list was in, how many on deal, and how many had both", () => {
    const figures = basketFigures(sums, names);
    expect(figures.map((f) => f.value)).toEqual(["100", "60%", "10", "0%", "3"]);
    // 107 carts: the 3 with both are counted once.
    expect(figures.map((f) => f.sub)).toEqual(["$60.00 average", "60 baskets", "$30.00 average", "0 baskets", "2.8% of baskets"]);
  });

  it("averages over the carts, with a dash where there are none", () => {
    const [deal, , pepsiDeal] = cartGroups(sums, names);
    expect(MEASURES.map((m) => measured(m, deal.sums))).toEqual(["$66.00", "12.0", "10.0%"]);
    expect(MEASURES.map((m) => measured(m, pepsiDeal.sums))).toEqual(["—", "—", "—"]);
  });
});
