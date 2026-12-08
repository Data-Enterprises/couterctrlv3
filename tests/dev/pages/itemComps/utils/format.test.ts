import { describe, expect, it } from "vitest";
import { shortAmount } from "@/pages/itemComps/dev/utils/format";

describe("the week chart", () => {
  it("shortens the figure on a column", () => {
    expect([52300, 9960, 2540, 999.7, 900, 0, 1240000].map((v) => shortAmount(v, "sales"))).toEqual(["$52k", "$10k", "$2.5k", "$1k", "$900", "$0", "$1.2M"]);
    expect([shortAmount(2500, "qty"), shortAmount(-1500, "sales")]).toEqual(["2.5k", "-$1.5k"]);
  });
});
