// Utils
import { normalizeProductCode } from "../../../../utils/productCode";

// Interfaces
import type { ProductLookupProduct } from "../../../../interfaces";
import type { CompList, CompPair, FoundItem } from "../../../../interfaces/itemComps";
import type { PairCodes } from "../interfaces";

/** The shortest name worth searching every store for. */
export const MIN_SEARCH = 3;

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

/** The codes ticked in a list, each once however many searches found it. */
export const chosenCodes = (list: CompList | undefined): Set<string> => {
  const off = new Set(list?.off);
  return new Set(list?.searches.flatMap((s) => s.items.map((i) => i.code)).filter((c) => !off.has(c)));
};

export const listName = (list: CompList | undefined) => list?.name.trim() || "Untitled list";

/** The two lists' codes, with an item in both counted for A only. */
export const pairCodes = (lists: CompList[], pair: CompPair): PairCodes => {
  const A = chosenCodes(lists.find((l) => l.id === pair.A));
  const all = chosenCodes(lists.find((l) => l.id === pair.B));
  const B = new Set([...all].filter((c) => !A.has(c)));
  return { A, B, shared: all.size - B.size };
};

/** "1 item", "38 items". */
export const plural = (n: number, one: string, many = `${one}s`) => `${n.toLocaleString("en-US")} ${n === 1 ? one : many}`;
