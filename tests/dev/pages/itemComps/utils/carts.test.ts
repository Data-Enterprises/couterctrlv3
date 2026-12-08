import { describe, expect, it } from "vitest";
import { dealGap, MEASURES } from "@/pages/itemComps/dev/utils/carts";
import type { BasketSums } from "@/pages/itemComps/dev/interfaces";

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

describe("deal carts against regular ones", () => {
  it("sets deal carts against regular ones, with no colour on small carts and nothing without both", () => {
    expect(MEASURES.map((m) => dealGap(m, sums.A))).toEqual([
      { text: "+$16.00", up: true },
      { text: "+5.0", up: true },
      { text: "-25.0 pts", up: null },
    ]);
    expect(MEASURES.map((m) => dealGap(m, sums.B))).toEqual([null, null, null]);
    expect(dealGap(MEASURES[0], { all: none, deal: { ...none, carts: 1, spend: 5 }, regular: { ...none, carts: 1, spend: 5.001 } })).toEqual({
      text: "$0.00",
      up: null,
    });
  });
});
