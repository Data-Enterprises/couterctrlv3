// Interfaces
import type { CompList, CompPair } from "../../../../interfaces/itemComps";
import type { PairCodes } from "../interfaces";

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
