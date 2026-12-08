import { describe, expect, it } from "vitest";
import { boxUpcs, codeSpellings, matchUpcs, pastedUpcs, readCsv, readUpcFile } from "@/pages/itemComps/dev/utils/upcs";

const upcsIn = (text: string) => readCsv(text).upcs;
/** jsdom's File has no text(). */
const file = (name: string, text: string) => Object.assign(new File([text], name), { text: () => Promise.resolve(text) });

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
    expect(upcsIn('Item,UPC,Qty\r\nCoke,"4900002891",12\r\nPepsi,1200000129,7\r\n')).toEqual(["4900002891", "1200000129"]);
    expect(upcsIn("4900002891,12\n1200000129,7")).toEqual(["4900002891", "1200000129"]);
  });
});

describe("a CSV's cells", () => {
  it("keeps a comma inside quotes in its cell, so the UPC column stays where it is", () => {
    expect(upcsIn('Item,UPC\n"COKE, 12PK",4900002891\n"PIE 9"" DEEP, FROZEN",1200000129')).toEqual(["4900002891", "1200000129"]);
  });

  it("reads past a lone inch mark", () => {
    expect(upcsIn('Item,UPC\nPIE 9" DEEP,4900002891')).toEqual(["4900002891"]);
  });
});

describe("which column is the UPCs", () => {
  it("finds it under another heading, a title, or none at all", () => {
    expect(upcsIn("Item,Barcode\n1,4900002890\n2,4900004256")).toEqual(["4900002890", "4900004256"]);
    expect(upcsIn("Item code,UPC\n88123456,4900002890")).toEqual(["4900002890"]);
    expect(upcsIn("UPC report\nItem,UPC\nCOKE,4900002890")).toEqual(["4900002890"]);
    expect(upcsIn("1,COKE,4900002890\n2,PEPSI,1200000129")).toEqual(["4900002890", "1200000129"]);
  });

  it("gives each list its own when there is a List column, as this page exports", () => {
    expect(readCsv("List,UPC,Item\nCoke,4900002890,COKE\nPepsi,1200000129,PEPSI").lists).toEqual({ coke: ["4900002890"], pepsi: ["1200000129"] });
    expect(readCsv("UPC\n4900002890").lists).toEqual({});
  });
});

describe("a UPC however it was written", () => {
  it("takes off what printing and Excel add", () => {
    for (const text of ["0-49000-02890-4", "0 49000 02890 4", "049000 028904"]) expect(pastedUpcs(text)).toEqual(["049000028904"]);
    expect(pastedUpcs("4900002890.0, '4900004256")).toEqual(["4900002890", "4900004256"]);
    // Three produce codes are three, not one printed UPC.
    expect(pastedUpcs("4011 4065 4225")).toEqual(["4011", "4065", "4225"]);
  });

  it("tells UPCs from names in a box, and won't take both", () => {
    expect(boxUpcs("4900002890\tCOKE 12PK")).toEqual(["4900002890"]);
    expect(boxUpcs("COKE 12PK\t4900002890\nCOKE ZERO\t4900004256")).toEqual(["4900002890", "4900004256"]);
    expect(boxUpcs("4011 4900002890")).toEqual(["4011", "4900002890"]);
    expect(boxUpcs("coke 12 pack, 7up")).toEqual([]);
    expect(boxUpcs("coke, 4900002890")).toBeNull();
    expect(boxUpcs("coke\n4900002890")).toBeNull();
  });
});

describe("a file that can't be used", () => {
  it("says why", async () => {
    const error = async (name: string, text: string) => (await readUpcFile(file(name, text))).error;
    expect(await error("list.xlsx", "PK 4900002890")).toMatch(/^list.xlsx isn't a CSV/);
    expect(await error("names.csv", "Item\nPepsi")).toBe("No UPCs in names.csv");
    expect(await error("cut.csv", "UPC\n4.9E+10\n4900002890")).toMatch(/^Excel cut UPCs short in cut.csv/);
    expect(await error("good.csv", "UPC\n4900002890")).toBeNull();
  });
});
