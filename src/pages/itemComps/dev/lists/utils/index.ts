// Utils
import { normalizeProductCode, parseUpcs } from "../../../../../utils/productCode";

// Interfaces
import type { ProductLookupProduct } from "../../../../../interfaces";
import type { FoundItem } from "../../../../../interfaces/itemComps";
import type { PairCodes } from "../../interfaces";

/** Result rows drawn before "Show all". */
export const ROWS_SHOWN = 100;

/** Stands in for the name of a pasted UPC that never sold here. */
export const NO_SALES = "No sales";

/** The shortest name worth searching every store for. */
export const MIN_SEARCH = 3;

/** A results row: tick, name, UPC, units, carts. */
export const RESULT_COLS = "grid grid-cols-[18px_minmax(0,1fr)_120px_80px_80px] gap-2.5 items-center px-2";

/** The editor's outline buttons. */
export const EDIT_BTN = "cc-btn-outline h-[30px] px-3 py-0 rounded-md text-[12px] text-content bg-custom-white disabled:opacity-40";

/**
 * Found products as list items, one per code, best sellers first.
 *
 * `now` gives the units and carts. `before` (the weeks before and last year) only
 * adds items that have since stopped selling. A product in no carts is a coupon's
 * code, not an item.
 */
export const foundItems = (now: ProductLookupProduct[], before: ProductLookupProduct[]): FoundItem[] => {
  const items = new Map<string, FoundItem>();
  const add = (p: ProductLookupProduct, current: boolean) => {
    const code = normalizeProductCode(p.product_code);
    if (!code || !p.baskets) return;
    const name = (p.item_descriptions ?? []).find((d) => d?.trim())?.trim() ?? "";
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

/**
 * How a printed UPC may be stored, likeliest first: as given, without its leading
 * zeros, and without its check digit. The sales say which one is real.
 */
export const codeSpellings = (upc: string): string[] => {
  const bare = upc.replace(/^0+/, "") || upc;
  const spellings = [upc, bare];
  if (upc.length >= 12) spellings.push(bare.slice(0, -1));
  return [...new Set(spellings)];
};

/** Each pasted UPC as the spelling that sold, or with no sales when none did. */
export const matchUpcs = (upcs: string[], sold: FoundItem[]): FoundItem[] => {
  const byCode = new Map(sold.map((i) => [i.code, i]));
  const matched = new Map<string, FoundItem>();
  for (const upc of upcs) {
    const spellings = codeSpellings(upc);
    const code = spellings.find((s) => byCode.has(s)) ?? spellings[spellings.length - 1];
    matched.set(code, byCode.get(code) ?? { code, name: NO_SALES, units: 0, carts: 0 });
  }
  return [...matched.values()];
};

/** What stops A and B being compared, or that some items are in both. Empty when there is nothing to say. */
export const pairNote = ({ A, B, shared }: PairCodes): string => {
  const short = [
    A.size ? "" : "List A needs items",
    // Every one of B's items can be A's.
    B.size ? "" : shared ? "Every item in List B is also in List A" : "List B needs items",
  ].filter(Boolean);
  if (short.length) return short.join(" | ");
  if (!shared) return "";
  return shared === 1
    ? "1 item is in both lists. It counts for List A only."
    : `${shared} items are in both lists. They count for List A only.`;
};

/** The UPCs in a CSV: the column headed UPC when there is one, else the first. */
export const upcsFromCsv = (text: string): string[] => {
  const rows = text
    .split(/\r?\n/)
    .map((line) => line.split(/[,;\t]/).map((cell) => cell.trim().replace(/^["'=]+|["']+$/g, "")));
  const at = (rows[0] ?? []).findIndex((h) => /upc|product.?code/i.test(h));
  return [...new Set(parseUpcs(rows.map((r) => r[Math.max(at, 0)] ?? "").join("\n")))];
};

/** Shorter forms of a name to try when it finds nothing: its first letters, and its letters without vowels. */
export const shorterForms = (text: string): string[] => {
  const word = text.trim().toLowerCase().split(/\s+/)[0] ?? "";
  const bare = word.charAt(0) + word.slice(1).replace(/[aeiou]/g, "");
  return [...new Set([word.slice(0, 4), bare.slice(0, 4)])].filter((f) => f.length >= MIN_SEARCH && f !== text.trim().toLowerCase());
};
