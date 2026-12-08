// Interfaces
import type { FoundItem } from "../../../../interfaces/itemComps";
import type { UpcFile } from "../interfaces";

/** Stands in for the name of a pasted UPC that never sold here. */
export const NO_SALES = "No sales";

/** Whether a printed code's last digit checks the rest. */
const checks = (upc: string) =>
  [...upc].reverse().reduce((t, d, i) => t + Number(d) * (i % 2 ? 3 : 1), 0) %
    10 ===
  0;

/** Whether 11 digits are a printed UPC that lost its leading zero, as Excel does. */
const lostItsZero = (upc: string) => upc.length === 11 && checks(upc);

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

/** Long enough that it can only be a UPC, not a size, a price or a row number. */
const LONG = 8;

/** The shortest code taken as one where nothing says it is: a produce code has 4 digits. */
const SHORT = 4;

/** How a printed UPC is spaced: "0 49000 02890 4", "049000 028904". */
const PRINTED = ["1,5,5,1", "1,10,1", "6,6", "1,6,6"];

/** "4.9E+10": a UPC that Excel cut short, whose last digits are gone. */
export const CUT_SHORT = /\d(\.\d+)?e\+\d+/i;

/** A heading over a column of UPCs. One that says so wins over an item code, which can be the vendor's own. */
const UPC_HEADING = /upc|gtin|bar.?code|\bean\b/i;
const HEADING = /upc|gtin|bar.?code|\bean\b|product.?code|item.?code/i;

/** Which of a heading row's cells is over the UPCs, or -1. */
const upcColumn = (row: string[]) => {
  const sure = row.findIndex((c) => UPC_HEADING.test(c));
  return sure >= 0 ? sure : row.findIndex((c) => HEADING.test(c));
};

/** One word as a code, without the quotes, ".0" or dashes around it. Null when it isn't one. */
const codeIn = (word: string): string | null => {
  const bare = word.replace(/^["'=]+|["']+$/g, "").replace(/\.0+$/, "");
  const joined = bare.replace(/-/g, "");
  if (!/^\d+$/.test(joined)) return null;
  return joined === bare || joined.length >= LONG ? joined : null;
};

/** A cell's UPCs: one printed with spaces is one UPC, and beside words only a long number is one. */
const cellCodes = (cell: string): string[] => {
  const words = cell.trim().split(/\s+/).map(codeIn);
  const codes = words.filter((c) => c !== null);
  if (codes.length < words.length) return codes.filter((c) => c.length >= LONG);
  const joined = codes.join("");
  return PRINTED.includes(codes.map((c) => c.length).join()) && checks(joined)
    ? [joined]
    : codes.filter((c) => /[1-9]/.test(c));
};

/** Every UPC in text that should hold nothing else. */
export const pastedUpcs = (text: string): string[] => [
  ...new Set(text.split(/[\n\r,;\t]+/).flatMap(cellCodes)),
];

/** A name as it is searched and compared. */
export const cleanName = (text: string) =>
  text.trim().replace(/\s+/g, " ").toLowerCase();

/** A CSV line's cells. A comma inside quotes is part of its cell ("COKE, 12PK"); a lone quote is an inch mark. */
const csvCells = (line: string): string[] => {
  const paired = (line.match(/"/g) ?? []).length % 2 === 0;
  return line
    .split(paired ? /[,;\t](?=(?:[^"]*"[^"]*")*[^"]*$)/ : /[,;\t]/)
    .map((cell) => cell.trim().replace(/^["'=]+|["']+$/g, ""));
};

/**
 * A CSV's UPCs: the column headed UPC, or the one with the most long numbers. A List
 * column, as this page exports, also gives each list's own.
 */
export const readCsv = (text: string): Omit<UpcFile, "name" | "error"> => {
  const rows = text
    .split(/\r?\n/)
    .filter((line) => line.trim())
    .map(csvCells);
  // The last heading near the top, so a title over the table isn't taken for one.
  const head = rows
    .slice(0, 5)
    .reduce((at, r, i) => (upcColumn(r) >= 0 ? i : at), -1);
  const body = rows.slice(head + 1);
  const longIn = (col: number) =>
    body.filter((r) => cellCodes(r[col] ?? "").some((c) => c.length >= LONG))
      .length;
  const width = Math.max(0, ...body.map((r) => r.length));
  const col =
    head >= 0
      ? upcColumn(rows[head])
      : Array.from({ length: width }, (_, i) => i).reduce(
          (best, i) => (longIn(i) > longIn(best) ? i : best),
          0,
        );
  const listCol =
    head >= 0 ? rows[head].findIndex((c) => /^list$/i.test(c)) : -1;

  const upcs = new Set<string>();
  const lists: Record<string, string[]> = {};
  for (const r of body)
    for (const code of cellCodes(r[col] ?? "")) {
      if (head < 0 && code.length < SHORT) continue;
      upcs.add(code);
      const list = cleanName(r[listCol] ?? "");
      if (list) (lists[list] ??= []).push(code);
    }
  return {
    upcs: [...upcs],
    lists,
    cutShort: body.some((r) => CUT_SHORT.test(r[col] ?? "")),
  };
};

/** Reads a file the user picked or dropped, with why it can't be used when it can't. */
export const readUpcFile = async (file: File): Promise<UpcFile> => {
  const { name } = file;
  if (!/\.(csv|txt)$/i.test(name))
    return {
      ...readCsv(""),
      name,
      error: `${name} isn't a CSV. In Excel, use Save As and choose CSV.`,
    };
  const read = readCsv(await file.text());
  return {
    ...read,
    name,
    error: read.cutShort
      ? `Excel cut UPCs short in ${name} (4.9E+10). Format that column as a number with no decimals, then save it again.`
      : read.upcs.length
        ? null
        : `No UPCs in ${name}`,
  };
};

/**
 * The UPCs in a box that also takes names. Empty when it holds only names; null when
 * it holds both, because one or the other would be dropped.
 */
export const boxUpcs = (text: string): string[] | null => {
  const lines = text.split(/\r?\n/).filter((l) => l.trim());
  if (lines.length > 1 && HEADING.test(lines[0])) return readCsv(text).upcs;
  const pieces = (lines.length > 1 ? lines : text.split(/[,;]/)).filter((p) =>
    p.trim(),
  );
  const found = pieces.map((piece) => {
    const columns = piece.split("\t");
    const codes = pastedUpcs(piece);
    const long = codes.filter((c) => c.length >= LONG);
    const onlyCodes =
      columns.length === 1 &&
      piece.split(/[\s,;]+/).every((w) => !w || codeIn(w) !== null);
    return onlyCodes && codes.every((c) => c.length >= SHORT) ? codes : long;
  });
  const held = found.filter((codes) => codes.length).length;
  return held && held < pieces.length ? null : [...new Set(found.flat())];
};

/** The items that are in a file, whichever way it spells them. */
export const itemsIn = (upcs: string[], items: FoundItem[]): FoundItem[] => {
  const codes = new Set(upcs.flatMap(codeSpellings));
  return items.filter((i) => codes.has(i.code));
};
