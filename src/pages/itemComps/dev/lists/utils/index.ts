// Utils
import { foundCodes } from "../../utils/lists";

// Interfaces
import type { CompList } from "../../../../../interfaces/itemComps";
import type { PairCodes } from "../../interfaces";
import type { SubTag } from "../interfaces";

/** Result rows drawn before "Show all". */
export const ROWS_SHOWN = 100;

/** A results row: tick, name, sub department, UPC, units, carts. */
export const RESULT_COLS =
  "grid grid-cols-[18px_minmax(0,1fr)_130px_110px_70px_70px] gap-2.5 items-center px-2";

/** The editor's outline buttons. */
export const EDIT_BTN =
  "cc-btn-outline h-[30px] px-3 py-0 rounded-md text-[12px] text-content bg-custom-white disabled:opacity-40";

/** A list's sub departments, most items first. Two spellings that differ only in case are one. */
export const subTags = (
  list: CompList,
  subs: Record<string, string>,
): SubTag[] => {
  const off = new Set(list.off);
  const tags = new Map<string, SubTag>();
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
