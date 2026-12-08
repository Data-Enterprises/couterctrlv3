import { describe, expect, it } from "vitest";
import { columnShare } from "@/pages/itemComps/dev/utils";

describe("a week's column", () => {
  it("draws every week from zero, against the biggest of either list", () => {
    expect([columnShare(52000, 52000), columnShare(13000, 52000)]).toEqual([1, 0.25]);
  });

  it("draws no column for a week with no sales or more returned than sold", () => {
    expect([columnShare(0, 52000), columnShare(0, 0), columnShare(-20, 100)]).toEqual([0, 0, 0]);
  });
});
