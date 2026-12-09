import { describe, expect, it } from "vitest";
import { allItems, discountItems, foundTags, pairNote, pasteLabel, searchNames, shownSearch } from "@/pages/itemComps/dev/lists/utils";
import { chosenCodes, foundItems, pairCodes, pairNames, shorterForms } from "@/pages/itemComps/dev/utils/lists";
import type { CompList } from "@/interfaces/itemComps";
import type { ProductLookupProduct } from "@/interfaces";

const product = (product_code: string, units: number, baskets: number, names: (string | null)[] | null) =>
  ({ product_code, units, baskets, item_descriptions: names, discount_descriptions: null }) as ProductLookupProduct;

const list = (id: string, codes: string[], off: string[] = []): CompList => ({
  id,
  name: id,
  off, offSubs: [],
  shown: "x",
  searches: [
    { label: "x", kind: "name", scope: "", missing: [], items: codes.map((code) => ({ code, name: code, units: 1, carts: 1 })) },
  ],
});

describe("every item in a list", () => {
  const two: CompList = {
    ...list("pepsi", []),
    shown: null,
    searches: [
      { label: "pepsi", kind: "name", scope: "", missing: [], items: [{ code: "1", name: "PEPSI", units: 5, carts: 5 }, { code: "2", name: "DEW", units: 9, carts: 9 }] },
      { label: "Pasted UPCs", kind: "upcs", scope: "", missing: [], items: [{ code: "2", name: "DEW", units: 9, carts: 9 }, { code: "3", name: "STARRY", units: 1, carts: 1 }] },
    ],
  };

  it("lists each item once, best sellers first", () => {
    expect(allItems(two).map((i) => i.code)).toEqual(["2", "1", "3"]);
  });

  it("names the searches that found each item", () => {
    expect(Object.fromEntries(searchNames(two))).toEqual({ "1": '"pepsi"', "2": '"pepsi" | Pasted UPCs', "3": "Pasted UPCs" });
  });

  it("shows every item until a search is picked, and a list of one search always shows it", () => {
    expect(shownSearch(two)).toBeNull();
    expect(shownSearch({ ...two, shown: "pepsi" })?.label).toBe("pepsi");
    expect(shownSearch({ ...two, searches: [two.searches[0]] })?.label).toBe("pepsi");
  });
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

describe("items only a discount's name found", () => {
  const rang = (code: string, name: string, ...discounts: string[]) => ({ ...product(code, 5, 5, [name]), discount_descriptions: discounts });
  const pepsi = () => foundItems([rang("1", "Pepsi 12PK", "DC PEPSI-COLA"), rang("2", "MTN DEW 12PK", "SAVE $1", "DC PEPSI-COLA")], [rang("3", "STARRY 12PK", "DC PEPSI-COLA")], "pepsi");
  const holding = (...searches: CompList["searches"]): CompList => ({ ...list("a", []), searches });
  const search = (label: string, items: CompList["searches"][0]["items"], kind: "name" | "upcs" = "name") => ({ label, kind, scope: "", missing: [], items });

  it("carry that discount, whichever weeks they sold in", () => {
    expect(pepsi().map((i) => [i.name, i.discount])).toEqual([
      ["MTN DEW 12PK", "DC PEPSI-COLA"],
      ["Pepsi 12PK", null],
      ["STARRY 12PK", "DC PEPSI-COLA"],
    ]);
  });

  it("aren't, once any week has the word in their own name", () => {
    expect(foundItems([rang("2", "MTN DEW", "DC PEPSI")], [rang("2", "PEPSI DEW")], "pepsi")[0].discount).toBeNull();
  });

  it("make a tag of their own, beside the ones found by name", () => {
    const found = holding(search("pepsi", pepsi()));
    expect(foundTags({ ...found, off: ["3"] }, discountItems(found))).toEqual([
      { name: "Item name", codes: ["1"], total: 1, on: 1 },
      { name: "Discount", codes: ["2", "3"], total: 2, on: 1 },
    ]);
  });

  it("leave it when another search finds them by name, or they are added by UPC", () => {
    const dew = foundItems([rang("2", "MTN DEW 12PK")], [], "mtn");
    const starry = [{ code: "3", name: "STARRY 12PK", units: 1, carts: 1 }];
    const all = holding(search("pepsi", pepsi()), search("mtn", dew), search("Pasted UPCs", starry, "upcs"));
    expect(discountItems(all).size).toBe(0);
    expect(foundTags(all, discountItems(all))).toEqual([]);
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

describe("the pair", () => {
  it("counts an item in both lists for the smaller one, so one brand can be compared with part of it", () => {
    const of = (a: CompList, b: CompList) => pairCodes([a, b], { A: "a", B: "b" });
    const zero = of(list("a", ["1", "2", "3"]), list("b", ["3"]));
    expect([[...zero.A], [...zero.B]]).toEqual([["1", "2"], ["3"]]);
    expect(pairNote(zero)).toBe("1 item is in both lists. It counts for List B only.");
    // Two that never sold don't make a list the bigger one.
    const b = list("b", ["1", "8", "9"]);
    b.searches[0].items.slice(1).forEach((i) => (i.name = "No sales"));
    expect([...of(list("a", ["1", "2"]), b).A]).toEqual(["2"]);
  });

  it("counts it for A when they are the same size", () => {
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
    expect(pairNote(pairCodes([list("a", ["1"]), list("b", ["1"])], { A: "a", B: "b" }))).toBe("Both lists have the same items");
  });
});

describe("shorter forms", () => {
  it("offers the short spellings receipts use", () => {
    expect(shorterForms("Folgers")).toEqual(["folg", "flgr"]);
    expect(shorterForms("coke")).toEqual([]);
    expect(shorterForms("lay's")).toEqual(["lays", "lys"]);
    expect(shorterForms("Coca-Cola classic")).toEqual(["coca"]);
  });
});
