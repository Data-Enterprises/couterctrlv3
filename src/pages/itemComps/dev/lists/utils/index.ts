// Utils
import { MIN_SEARCH } from "../../utils/lists";

// Interfaces
import type { CompList } from "../../../../../interfaces/itemComps";
import type { PairCodes } from "../../interfaces";

/** Result rows drawn before "Show all". */
export const ROWS_SHOWN = 100;

/** A results row: tick, name, UPC, units, carts. */
export const RESULT_COLS =
  "grid grid-cols-[18px_minmax(0,1fr)_120px_80px_80px] gap-2.5 items-center px-2";

/** The editor's outline buttons. */
export const EDIT_BTN =
  "cc-btn-outline h-[30px] px-3 py-0 rounded-md text-[12px] text-content bg-custom-white disabled:opacity-40";

/** What stops A and B being compared, or that some items are in both. Empty when there is nothing to say. */
export const pairNote = ({ A, B, shared }: PairCodes): string => {
  const short = [
    A.size ? "" : "List A needs items",
    // Every one of B's items can be A's.
    B.size
      ? ""
      : shared
        ? "Every item in List B is also in List A"
        : "List B needs items",
  ].filter(Boolean);
  if (short.length) return short.join(" | ");
  if (!shared) return "";
  return shared === 1
    ? "1 item is in both lists. It counts for List A only."
    : `${shared} items are in both lists. They count for List A only.`;
};

/** What a paste is called in its list. Each gets a label of its own, because a search with the same label is replaced. */
export const pasteLabel = (list: CompList): string => {
  const taken = new Set(list.searches.map((s) => s.label));
  let label = "Pasted UPCs";
  for (let n = 2; taken.has(label); n += 1) label = `Pasted UPCs ${n}`;
  return label;
};

/** Shorter forms of a name to try when it finds nothing: its first letters, and its letters without vowels. */
export const shorterForms = (text: string): string[] => {
  const word = text.trim().toLowerCase().split(/\s+/)[0] ?? "";
  const bare = word.charAt(0) + word.slice(1).replace(/[aeiou]/g, "");
  return [...new Set([word.slice(0, 4), bare.slice(0, 4)])].filter(
    (f) => f.length >= MIN_SEARCH && f !== text.trim().toLowerCase(),
  );
};
