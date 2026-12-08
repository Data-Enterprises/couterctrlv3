import { describe, expect, it } from "vitest";
import { codeSpellings, matchUpcs, upcsFromCsv } from "@/pages/itemComps/dev/utils/upcs";

describe("pasted UPCs", () => {
  it("tries a printed UPC without its leading zero and check digit", () => {
    expect(codeSpellings("049000028911")).toEqual(["049000028911", "49000028911", "4900002891"]);
    expect(codeSpellings("4011")).toEqual(["4011"]);
  });

  it("finds one that lost its leading zero in Excel, but only when its check digit is right", () => {
    expect(codeSpellings("49000028904")).toEqual(["49000028904", "4900002890"]);
    expect(codeSpellings("49000028905")).toEqual(["49000028905"]);
  });

  it("keeps the spelling that sold, and one that never sold as No sales", () => {
    const sold = [{ code: "4900002891", name: "COKE 12PK", units: 5, carts: 4 }];
    expect(matchUpcs(["049000028911", "4011"], sold)).toEqual([
      sold[0],
      { code: "4011", name: "No sales", units: 0, carts: 0 },
    ]);
  });

  it("counts the same item once when it is pasted in two spellings", () => {
    const sold = [{ code: "4900002891", name: "COKE 12PK", units: 5, carts: 4 }];
    expect(matchUpcs(["049000028911", "4900002891"], sold)).toEqual(sold);
  });

  it("reads a CSV's UPC column and leaves its other numbers alone", () => {
    expect(upcsFromCsv('Item,UPC,Qty\r\nCoke,"4900002891",12\r\nPepsi,1200000129,7\r\n')).toEqual(["4900002891", "1200000129"]);
    expect(upcsFromCsv("4900002891,12\n1200000129,7")).toEqual(["4900002891", "1200000129"]);
  });
});

describe("a CSV's cells", () => {
  it("keeps a comma inside quotes in its cell, so the UPC column stays where it is", () => {
    expect(upcsFromCsv('Item,UPC\n"COKE, 12PK",4900002891\n"PIE 9"" DEEP, FROZEN",1200000129')).toEqual(["4900002891", "1200000129"]);
  });

  it("reads past a lone inch mark", () => {
    expect(upcsFromCsv('Item,UPC\nPIE 9" DEEP,4900002891')).toEqual(["4900002891"]);
  });
});
