// Utils
import { parseUpcs } from "../../../../utils/productCode";

// Interfaces
import type { FoundItem } from "../../../../interfaces/itemComps";

/** Stands in for the name of a pasted UPC that never sold here. */
export const NO_SALES = "No sales";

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
export const boxUpcs = (text: string): string[] => {
  const parts = text.split(/[\s,;]+/).filter(Boolean);
  if (parts.every((p) => /^\d{4,}$/.test(p))) return [...new Set(parts)];
  return /\n/.test(text.trim()) ? upcsFromCsv(text) : [];
};
