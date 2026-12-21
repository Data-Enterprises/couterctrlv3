import { describe, expect, it } from "vitest";
import { weight3 } from "@/pages/sales/dev/storePanel/utils";

describe("the item view's weight", () => {
  it("shows three places, no unit", () => {
    expect(weight3(105.7)).toBe("105.700");
    expect(weight3(3323.25)).toBe("3,323.250");
  });
});
