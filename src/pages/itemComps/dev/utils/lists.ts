// Utils
import { normalizeProductCode, parseUpcs } from "../../../../utils/productCode";

// Interfaces
import type { Side } from "../../../../components-dev/compare/interfaces";
import type { ProductLookupProduct } from "../../../../interfaces";
import type {
  CompList,
  CompPair,
  FoundItem,
} from "../../../../interfaces/itemComps";
import type { BoxSearch, BoxText, PairCodes } from "../interfaces";

/** The shortest name worth searching every store for. */
export const MIN_SEARCH = 3;

/** Stands in for the name of a pasted UPC that never sold here. */
export const NO_SALES = "No sales";

/**
 * Found products as list items, one per code, best sellers first.
 *
 * `now` gives the units and carts, its weeks added together. `before` (the weeks
 * before) only adds items that have since stopped selling. A product in no carts is a
 * coupon's code, not an item.
 */
export const foundItems = (
  now: ProductLookupProduct[],
  before: ProductLookupProduct[],
): FoundItem[] => {
  const items = new Map<string, FoundItem>();
  const add = (p: ProductLookupProduct, current: boolean) => {
    const code = normalizeProductCode(p.product_code);
    if (!code || !p.baskets) return;
    const name =
      (p.item_descriptions ?? []).find((d) => d?.trim())?.trim() ?? "";
    const item = items.get(code) ?? { code, name: "", units: 0, carts: 0 };
    if (!item.name) item.name = name;
    if (current) {
      item.units += p.units ?? 0;
      item.carts += p.baskets;
    }
    items.set(code, item);
  };
  now.forEach((p) => add(p, true));
  before.forEach((p) => add(p, false));
  return [...items.values()]
    .map((i) => ({ ...i, name: i.name || i.code }))
    .sort((a, b) => b.units - a.units || a.name.localeCompare(b.name));
};

/** Whether 11 digits are a printed UPC that lost its leading zero, as Excel does: the last one checks the rest. */
const lostItsZero = (upc: string) =>
  upc.length === 11 &&
  [...upc].reduce((t, d, i) => t + Number(d) * (i % 2 ? 3 : 1), 0) % 10 === 0;

/**
 * How a printed UPC may be stored, likeliest first: as given, without its leading
 * zeros, and without its check digit. The sales say which one is real.
 */
export const codeSpellings = (upc: string): string[] => {
  const bare = upc.replace(/^0+/, "") || upc;
  const spellings = [upc, bare];
  if (upc.length >= 12 || lostItsZero(upc)) spellings.push(bare.slice(0, -1));
  return [...new Set(spellings)];
};

/** Each pasted UPC as the spelling that sold, or with no sales when none did. */
export const matchUpcs = (upcs: string[], sold: FoundItem[]): FoundItem[] => {
  const byCode = new Map(sold.map((i) => [i.code, i]));
  const matched = new Map<string, FoundItem>();
  for (const upc of upcs) {
    const spellings = codeSpellings(upc);
    const code =
      spellings.find((s) => byCode.has(s)) ?? spellings[spellings.length - 1];
    matched.set(
      code,
      byCode.get(code) ?? { code, name: NO_SALES, units: 0, carts: 0 },
    );
  }
  return [...matched.values()];
};

/** A CSV line's cells. A comma inside quotes is part of its cell ("COKE, 12PK"); a lone quote is an inch mark. */
const csvCells = (line: string): string[] => {
  const paired = (line.match(/"/g) ?? []).length % 2 === 0;
  return line
    .split(paired ? /[,;\t](?=(?:[^"]*"[^"]*")*[^"]*$)/ : /[,;\t]/)
    .map((cell) => cell.trim().replace(/^["'=]+|["']+$/g, ""));
};

/** The UPCs in a CSV: the column headed UPC when there is one, else the first. */
export const upcsFromCsv = (text: string): string[] => {
  const rows = text.split(/\r?\n/).map(csvCells);
  const at = (rows[0] ?? []).findIndex((h) => /upc|product.?code/i.test(h));
  return [
    ...new Set(parseUpcs(rows.map((r) => r[Math.max(at, 0)] ?? "").join("\n"))),
  ];
};

/**
 * The UPCs typed or pasted into a box, which also takes names: nothing but numbers of
 * 4 digits or more, or a copied column with a heading. Empty when it reads as a name.
 */
const boxUpcs = (text: string): string[] => {
  const parts = text.split(/[\s,;]+/).filter(Boolean);
  if (parts.every((p) => /^\d{4,}$/.test(p))) return [...new Set(parts)];
  return /\n/.test(text.trim()) ? upcsFromCsv(text) : [];
};

/** What a box on the search card asks for, or null when it is empty. `n` tells two pasted lists apart. */
export const boxSearch = (
  { text, file }: BoxText,
  n: number,
): BoxSearch | null => {
  if (!text.trim()) return null;
  const upcs = file ? parseUpcs(text) : boxUpcs(text);
  if (!upcs.length)
    return {
      kind: "name",
      label: text.trim().replace(/\s+/g, " ").toLowerCase(),
    };
  return {
    kind: "upcs",
    label: file ?? "Pasted UPCs",
    name: file ? file.replace(/\.\w+$/, "").slice(0, 40) : `UPC list ${n}`,
    upcs,
  };
};

/** "12 UPCs added", and how many of them never sold. */
export const addedNote = (items: FoundItem[]) => {
  const unsold = items.filter((i) => i.name === NO_SALES).length;
  const added = `${plural(items.length, "UPC")} added`;
  return unsold ? `${added} | ${unsold} didn't sell: kept as No sales` : added;
};

/** The codes ticked in a list, each once however many searches found it. */
export const chosenCodes = (list: CompList | undefined): Set<string> => {
  const off = new Set(list?.off);
  return new Set(
    list?.searches
      .flatMap((s) => s.items.map((i) => i.code))
      .filter((c) => !off.has(c)),
  );
};

export const listName = (list: CompList | undefined) =>
  list?.name.trim() || "Untitled list";

/** The two lists' names on the report. One with no name is List A or List B, and two named alike get their letter. */
export const pairNames = (
  lists: CompList[],
  pair: CompPair,
): Record<Side, string> => {
  const name = (side: Side) =>
    lists.find((l) => l.id === pair[side])?.name.trim() || `List ${side}`;
  const A = name("A");
  const B = name("B");
  return A.toLowerCase() === B.toLowerCase()
    ? { A: `${A} (A)`, B: `${B} (B)` }
    : { A, B };
};

/** The two lists' codes, with an item in both counted for A only. */
export const pairCodes = (lists: CompList[], pair: CompPair): PairCodes => {
  const A = chosenCodes(lists.find((l) => l.id === pair.A));
  const all = chosenCodes(lists.find((l) => l.id === pair.B));
  const B = new Set([...all].filter((c) => !A.has(c)));
  return { A, B, shared: all.size - B.size };
};

/** "1 item", "38 items". */
export const plural = (n: number, one: string, many = `${one}s`) =>
  `${n.toLocaleString("en-US")} ${n === 1 ? one : many}`;
