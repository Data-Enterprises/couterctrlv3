// Utils
import { normalizeProductCode } from "../../../../utils/productCode";
import { NO_SALES } from "./upcs";

// Interfaces
import type { Side } from "../../../../components-dev/compare/interfaces";
import type { ProductLookupProduct } from "../../../../interfaces";
import type {
  CompList,
  CompPair,
  FoundItem,
} from "../../../../interfaces/itemComps";
import type { PairCodes } from "../interfaces";

/** The shortest name worth searching every store for. */
export const MIN_SEARCH = 3;

/** Shorter forms of a name to try when it finds nothing: its first word as receipts print it, with no punctuation, then its first letters, with and without vowels. */
export const shorterForms = (text: string): string[] => {
  const whole = text.trim().toLowerCase();
  const word =
    whole
      .replace(/['\u2019]/g, "")
      .split(/[^a-z0-9]+/)
      .find((w) => w.length >= MIN_SEARCH) ?? "";
  const bare = word.charAt(0) + word.slice(1).replace(/[aeiou]/g, "");
  const first = word === whole ? [] : [word];
  return [...new Set([...first, word.slice(0, 4), bare.slice(0, 4)])].filter(
    (f) => f.length >= MIN_SEARCH && f !== whole,
  );
};

/**
 * Found products as list items, one per code, best sellers first.
 *
 * `now` gives the units and carts, its weeks added together. `before` (the weeks
 * before) only adds items that have since stopped selling. A product in no carts is a
 * coupon's code, not an item.
 *
 * The server also finds an item by the discounts it rang with: "pepsi" reaches Mountain
 * Dew through "DC PEPSI-COLA". `text`, the name searched, tells those apart.
 */
export const foundItems = (
  now: ProductLookupProduct[],
  before: ProductLookupProduct[],
  text?: string,
): FoundItem[] => {
  const items = new Map<string, FoundItem>();
  const named = (names: (string | null)[] | null) =>
    names?.find((n) => n?.toLowerCase().includes(text?.toLowerCase() ?? ""));
  const add = (p: ProductLookupProduct, current: boolean) => {
    const code = normalizeProductCode(p.product_code);
    if (!code || !p.baskets) return;
    const name =
      (p.item_descriptions ?? []).find((d) => d?.trim())?.trim() ?? "";
    const item = items.get(code) ?? { code, name: "", units: 0, carts: 0 };
    if (!item.name) item.name = name;
    if (text && item.discount !== null)
      item.discount = named(p.item_descriptions)
        ? null
        : (item.discount ?? named(p.discount_descriptions)?.trim());
    if (current) {
      item.units += p.units ?? 0;
      item.carts += p.baskets;
    }
    items.set(code, item);
  };
  now.forEach((p) => add(p, true));
  before.forEach((p) => add(p, false));
  return [...items.values()]
    .map((i) => ({
      ...i,
      name: i.name || i.code,
      ...(text ? { discount: i.discount ?? null } : {}),
    }))
    .sort((a, b) => b.units - a.units || a.name.localeCompare(b.name));
};

/** "12 UPCs added", and how many of them never sold. */
export const addedNote = (items: FoundItem[]) => {
  const unsold = items.filter((i) => i.name === NO_SALES).length;
  const added = `${plural(items.length, "UPC")} added`;
  return unsold ? `${added} | ${unsold} didn't sell: kept as No sales` : added;
};

/** Every code a list's searches found, ticked or not. */
export const foundCodes = ({
  searches,
}: Pick<CompList, "searches">): string[] => [
  ...new Set(searches.flatMap((s) => s.items.map((i) => i.code))),
];

/** The codes ticked in a list, each once however many searches found it. */
export const chosenCodes = (list: CompList | undefined): Set<string> => {
  const off = new Set(list?.off);
  return new Set(list ? foundCodes(list).filter((c) => !off.has(c)) : []);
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

/**
 * The two lists' codes. An item in both counts for the smaller list, so "coke zero"
 * against "coke" is Zero against the rest. Items that never sold don't make a list
 * bigger, and A keeps them when the two are the same size.
 */
export const pairCodes = (lists: CompList[], pair: CompPair): PairCodes => {
  const unsold = new Set(
    lists.flatMap((l) =>
      l.searches.flatMap((s) =>
        s.items.filter((i) => i.name === NO_SALES).map((i) => i.code),
      ),
    ),
  );
  const size = (codes: Set<string>) =>
    [...codes].filter((c) => !unsold.has(c)).length;
  const A = chosenCodes(lists.find((l) => l.id === pair.A));
  const B = chosenCodes(lists.find((l) => l.id === pair.B));
  const without = (codes: Set<string>, others: Set<string>) =>
    new Set([...codes].filter((c) => !others.has(c)));
  const keeper: Side = size(B) < size(A) ? "B" : "A";
  return {
    A: keeper === "A" ? A : without(A, B),
    B: keeper === "B" ? B : without(B, A),
    shared: A.size - without(A, B).size,
    keeper,
  };
};

/** "1 item", "38 items". */
export const plural = (n: number, one: string, many = `${one}s`) =>
  `${n.toLocaleString("en-US")} ${n === 1 ? one : many}`;
