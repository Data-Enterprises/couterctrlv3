import { describe, expect, it } from "vitest";
import { asName, blockedBy, boxSearch, sameItems, swapName } from "@/pages/itemComps/dev/utils/card";
import type { ListSearch } from "@/interfaces/itemComps";
import type { UpcFile } from "@/pages/itemComps/dev/interfaces";

const file = (over: Partial<UpcFile> = {}): UpcFile => ({ name: "ad.csv", upcs: ["1"], lists: {}, cutShort: false, error: null, ...over });
const read = (text: string, from: UpcFile | null = null) => boxSearch(text, 1, from);

describe("a box on the search card", () => {
  it("takes numbers as UPCs and anything else as names, split on commas and lines", () => {
    expect(read(" , ")).toBeNull();
    expect(read("Coke  Zero ")).toEqual({ kind: "names", names: ["coke zero"] });
    expect(read("coke, Sprite\ncoke")).toEqual({ kind: "names", names: ["coke", "sprite"] });
    expect(read("7up")).toMatchObject({ kind: "names" });
    expect(read("365")).toMatchObject({ kind: "names" });
    expect(read("4011, 4900002891\n4011")).toMatchObject({ kind: "upcs", name: "UPC list 1", upcs: ["4011", "4900002891"] });
    expect(read("UPC\n4900002891\n1200000129\n")).toMatchObject({ kind: "upcs", upcs: ["4900002891", "1200000129"] });
  });

  it("says what can't be searched", () => {
    const why = (text: string) => (read(text) as { why?: string }).why;
    expect(why("co")).toBe("type at least 3 letters");
    expect(why("coke, co")).toBe("each name needs at least 3 letters");
    expect(why("coke, 4900002890")).toBe("use names or UPCs, not both");
    expect(why("4.9E+10")).toMatch(/^Excel cut/);
    expect(why(Array.from({ length: 11 }, (_, i) => `name ${i}`).join())).toBe("use 10 names at most");
  });

  it("takes a list's own UPCs when the file names it, commas and all", () => {
    const own = file({ lists: { "coke, sprite": ["1", "2", "1"] } });
    expect(read("Coke, sprite", own)).toEqual({ kind: "upcs", label: "ad.csv", name: "Coke, sprite", upcs: ["1", "2"], listed: true });
    expect(read("pepsi", own)).toEqual({ kind: "names", names: ["pepsi"] });
  });
});

describe("what stops the card", () => {
  const stop = (a: string, b: string, from: UpcFile | null = null) => blockedBy({ A: read(a, from), B: read(b, from) }, from);

  it("needs something in both lists, and a name in each with a file", () => {
    expect(stop("", "")).toBe("List A and List B: type an item name or paste UPCs");
    expect(stop("coke", "")).toBe("List B: type an item name or paste UPCs");
    expect(stop("coke", "", file())).toBe("List B: type a name to pick its items from ad.csv");
    expect(stop("coke", "pepsi", file())).toBeNull();
    expect(stop("coke", "4900002890", file())).toBeNull();
  });

  it("won't ignore a file quietly", () => {
    expect(stop("coke", "pepsi", file({ error: "No UPCs in ad.csv" }))).toBe("No UPCs in ad.csv");
    expect(stop("4900002891", "4900002890", file())).toMatch(/ad.csv isn't used/);
  });
});

describe("two lists that can't be compared", () => {
  const found = (...items: [string, string][]): ListSearch[] => [{ label: "x", kind: "upcs", scope: "", missing: [], items: items.map(([code, name]) => ({ code, name, units: 1, carts: 1 })) }];

  it("are the ones that sold the same items", () => {
    expect(sameItems({ A: found(["1", "COKE"]), B: found(["1", "COKE"]) })).toBe(true);
    expect(sameItems({ A: found(["1", "COKE"]), B: found(["1", "COKE"], ["9", "No sales"]) })).toBe(true);
    expect(sameItems({ A: found(["1", "COKE"], ["2", "ZERO"]), B: found(["2", "ZERO"]) })).toBe(false);
  });
});

describe("a box's names", () => {
  it("swaps the one that found nothing, and leaves the rest", () => {
    expect(swapName("Coke,  folgers", "folgers", "flgr")).toBe("Coke, flgr");
  });

  it("name the list", () => {
    expect(asName(" coke  zero")).toBe("Coke zero");
  });
});
