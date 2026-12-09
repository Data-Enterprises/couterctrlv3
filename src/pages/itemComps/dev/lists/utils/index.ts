// Utils
import { foundCodes } from "../../utils/lists";

// Interfaces
import type {
  CompList,
  FoundItem,
  ListSearch,
} from "../../../../../interfaces/itemComps";
import type { PairCodes } from "../../interfaces";
import type { FoundTag, ItemTag } from "../interfaces";

/** Result rows drawn before "Show all". */
export const ROWS_SHOWN = 100;

/** A results row: tick, name, sub department, UPC, units, carts. */
export const RESULT_COLS =
  "grid grid-cols-[18px_minmax(0,1fr)_130px_110px_70px_70px] gap-2.5 items-center px-2";

/** A results row with the Search column, for a list of more than one search. */
export const RESULT_COLS_SEARCH =
  "grid grid-cols-[18px_minmax(0,1fr)_128px_130px_110px_70px_70px] gap-2.5 items-center px-2";

/** The search the editor shows, or null for every item. A list of one search always shows it. */
export const shownSearch = (list: CompList): ListSearch | null =>
  list.searches.find((s) => s.label === list.shown) ??
  (list.searches.length === 1 ? list.searches[0] : null);

/** Every item a list's searches found, once each, best sellers first. */
export const allItems = (list: CompList): FoundItem[] => {
  const items = new Map<string, FoundItem>();
  for (const s of list.searches)
    for (const i of s.items) if (!items.has(i.code)) items.set(i.code, i);
  return [...items.values()].sort(
    (a, b) => b.units - a.units || a.name.localeCompare(b.name),
  );
};

/** Each item's searches as their chips name them: "pepsi" | "dew". */
export const searchNames = (list: CompList): Map<string, string> => {
  const names = new Map<string, string[]>();
  for (const s of list.searches) {
    const name = s.kind === "name" ? `"${s.label}"` : s.label;
    for (const i of s.items)
      names.set(i.code, [...(names.get(i.code) ?? []), name]);
  }
  return new Map([...names].map(([code, n]) => [code, n.join(" | ")]));
};

/** A search chip's look, picked or not. */
export const CHIP_ON = "bg-brand_navy border-brand_navy text-custom-white";
export const CHIP_OFF = "bg-custom-white border-brand_line_2 text-content";

/** A row of a list's ⋯ menu. */
export const MENU_ITEM =
  "w-full flex items-center gap-2 px-3 h-8 text-[13px] text-content hover:bg-fill_soft disabled:opacity-40 disabled:hover:bg-transparent";

/** The editor's outline buttons. */
export const EDIT_BTN =
  "cc-btn-outline h-[30px] px-3 py-0 rounded-md text-[12px] text-content bg-custom-white disabled:opacity-40";

/** A list's sub departments, most items first. Two spellings that differ only in case are one. */
export const subTags = (
  list: CompList,
  subs: Record<string, string>,
): ItemTag[] => {
  const off = new Set(list.off);
  const tags = new Map<string, ItemTag>();
  for (const code of foundCodes(list)) {
    const name = subs[code];
    if (!name) continue;
    const key = name.toLowerCase();
    const tag = tags.get(key) ?? { name, total: 0, on: 0 };
    tag.total += 1;
    if (!off.has(code)) tag.on += 1;
    tags.set(key, tag);
  }
  return [...tags.values()].sort(
    (a, b) => b.total - a.total || a.name.localeCompare(b.name),
  );
};

/** The items in a list that only a discount's name found, with that discount. One that any search found by its own name, or that was added by UPC, isn't one. */
export const discountItems = (list: CompList): Map<string, string> => {
  const items = list.searches.flatMap((s) => s.items);
  const own = new Set(items.flatMap((i) => (i.discount ? [] : i.code)));
  return new Map(
    items.flatMap((i) =>
      i.discount && !own.has(i.code) ? [[i.code, i.discount]] : [],
    ),
  );
};

/** A list's items by how a name found them: their own name, or a discount's. Empty when no discount found any. */
export const foundTags = (
  list: CompList,
  discounts: Map<string, string>,
): FoundTag[] => {
  if (!discounts.size) return [];
  const off = new Set(list.off);
  const own = new Set(
    list.searches.flatMap((s) =>
      s.items.flatMap((i) => (i.discount === null ? i.code : [])),
    ),
  );
  return [
    { name: "Item name", codes: [...own] },
    { name: "Discount", codes: [...discounts.keys()] },
  ].flatMap(({ name, codes }) =>
    codes.length
      ? {
          name,
          codes,
          total: codes.length,
          on: codes.filter((c) => !off.has(c)).length,
        }
      : [],
  );
};

/** What stops A and B being compared, or that some items are in both. Empty when there is nothing to say. */
export const pairNote = ({ A, B, shared, keeper }: PairCodes): string => {
  if (shared && !B.size) return "Both lists have the same items";
  const short = [
    A.size ? "" : "List A needs items",
    B.size ? "" : "List B needs items",
  ].filter(Boolean);
  if (short.length) return short.join(" | ");
  if (!shared) return "";
  return shared === 1
    ? `1 item is in both lists. It counts for List ${keeper} only.`
    : `${shared} items are in both lists. They count for List ${keeper} only.`;
};

/** What a paste is called in its list. Each gets a label of its own, because a search with the same label is replaced. */
export const pasteLabel = (list: CompList): string => {
  const taken = new Set(list.searches.map((s) => s.label));
  let label = "Pasted UPCs";
  for (let n = 2; taken.has(label); n += 1) label = `Pasted UPCs ${n}`;
  return label;
};
