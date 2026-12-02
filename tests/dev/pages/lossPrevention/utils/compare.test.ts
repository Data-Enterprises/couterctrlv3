import { describe, expect, it } from "vitest";
import { pctGapText, rateGapText } from "@/pages/lossPrevention/dev/utils/compare";

/* The gaps to the open store, as the Compare tab and Types compare print them. */

describe("the Compare gaps", () => {
  it("print points on vs usual, and points of sales or per 1k on the rate", () => {
    expect(pctGapText(216.99)).toBe("+216.99 pts");
    expect(pctGapText(-29.84)).toBe("−29.84 pts");
    expect(pctGapText(null)).toBe("—");
    expect(rateGapText(0.87, "amount")).toBe("+0.87 pts");
    expect(rateGapText(-1.25, "qty")).toBe("−1.3 per 1k");
  });
});
