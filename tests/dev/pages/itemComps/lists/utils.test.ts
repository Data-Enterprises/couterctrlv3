import { describe, expect, it } from "vitest";
import { pairNote, pasteLabel, shorterForms } from "@/pages/itemComps/dev/lists/utils";
import { boxSearch, chosenCodes, codeSpellings, foundItems, matchUpcs, pairCodes, pairNames, upcsFromCsv } from "@/pages/itemComps/dev/utils/lists";
import type { CompList } from "@/interfaces/itemComps";
import type { ProductLookupProduct } from "@/interfaces";

const product = (product_code: string, units: number, baskets: number, names: (string | null)[] | null) =>
  ({ product_code, units, baskets, item_descriptions: names, discount_descriptions: null }) as ProductLookupProduct;

const list = (id: string, codes: string[], off: string[] = []): CompList => ({
  id,
  name: id,
  off,
  shown: "x",
  searches: [
    { label: "x", kind: "name", scope: "", missing: [], items: codes.map((code) => ({ code, name: code, units: 1, carts: 1 })) },
  ],
});

describe("found items", () => {
  it("drops coupon codes, which are in no carts, and reads names past a null", () => {
    const items = foundItems(
      [product("4900002891", 10, 8, [null, "COKE 12PK"]), product("555", 0, 0, null), product("777", 3, 2, null)],
      [],
    );
    expect(items).toEqual([
      { code: "4900002891", name: "COKE 12PK", units: 10, carts: 8 },
      { code: "777", name: "777", units: 3, carts: 2 },
    ]);
  });

  it("adds an item that only sold before, with no units of its own", () => {
    const items = foundItems([product("1", 10, 8, ["COKE"])], [product("1", 99, 90, ["COKE"]), product("2", 50, 40, ["TAB"])]);
    expect(items).toEqual([
      { code: "1", name: "COKE", units: 10, carts: 8 },
      { code: "2", name: "TAB", units: 0, carts: 0 },
    ]);
  });

  it("joins one code spelled two ways", () => {
    expect(foundItems([product("12", 1, 1, ["A"]), product("12.0", 2, 2, ["A"])], [])).toEqual([
      { code: "12", name: "A", units: 3, carts: 3 },
    ]);
  });
});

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

describe("a paste's label", () => {
  it("is never one the list already has", () => {
    const named = (...labels: string[]): CompList => ({
      ...list("a", []),
      searches: labels.map((label) => ({ label, kind: "upcs", scope: "", missing: [], items: [] })),
    });
    expect(pasteLabel(named())).toBe("Pasted UPCs");
    expect(pasteLabel(named("Pasted UPCs", "Pasted UPCs 2"))).toBe("Pasted UPCs 3");
  });
});

describe("a box on the search card", () => {
  const read = (text: string) => boxSearch({ text, file: null }, 1);

  it("takes numbers as UPCs and anything else as a name", () => {
    expect(read(" ")).toBeNull();
    expect(read("Coke  Zero ")).toEqual({ kind: "name", label: "coke zero" });
    expect(read("7up")).toMatchObject({ kind: "name" });
    expect(read("365")).toMatchObject({ kind: "name" });
    expect(read("4011, 4900002891\n4011")).toMatchObject({ kind: "upcs", upcs: ["4011", "4900002891"] });
  });

  it("reads a copied column with its heading", () => {
    expect(read("UPC\n4900002891\n1200000129\n")).toMatchObject({ kind: "upcs", upcs: ["4900002891", "1200000129"] });
  });
});

describe("the pair", () => {
  it("counts an item in both lists for A only", () => {
    const codes = pairCodes([list("a", ["1", "2"]), list("b", ["2", "3"])], { A: "a", B: "b" });
    expect([...codes.A]).toEqual(["1", "2"]);
    expect([...codes.B]).toEqual(["3"]);
    expect(pairNote(codes)).toBe("1 item is in both lists. It counts for List A only.");
  });

  it("leaves out unticked items, so one unticked in A goes back to B", () => {
    expect([...chosenCodes(list("a", ["1", "2"], ["2"]))]).toEqual(["1"]);
    const codes = pairCodes([list("a", ["1", "2"], ["2"]), list("b", ["2"])], { A: "a", B: "b" });
    expect([...codes.B]).toEqual(["2"]);
    expect(pairNote(codes)).toBe("");
  });

  it("tells the two apart on the report when they have no names, or the same one", () => {
    const named = (id: string, name: string) => ({ ...list(id, []), name });
    const of = (a: string, b: string) => pairNames([named("a", a), named("b", b)], { A: "a", B: "b" });
    expect(of("Coke", "Pepsi")).toEqual({ A: "Coke", B: "Pepsi" });
    expect(of(" ", "")).toEqual({ A: "List A", B: "List B" });
    expect(of("Coke", "coke ")).toEqual({ A: "Coke (A)", B: "coke (B)" });
  });

  it("says why two lists can't be compared", () => {
    expect(pairNote(pairCodes([], { A: null, B: null }))).toBe("List A needs items | List B needs items");
    expect(pairNote(pairCodes([list("a", ["1"]), list("b", ["1"])], { A: "a", B: "b" }))).toBe("Every item in List B is also in List A");
  });
});

describe("shorter forms", () => {
  it("offers the short spellings receipts use", () => {
    expect(shorterForms("Folgers")).toEqual(["folg", "flgr"]);
    expect(shorterForms("coke")).toEqual([]);
  });
});
