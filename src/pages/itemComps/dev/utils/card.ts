// Utils
import { SIDES } from ".";
import { MIN_SEARCH, pairCodes, plural } from "./lists";
import { boxUpcs, cleanName, CUT_SHORT, NO_SALES } from "./upcs";

// Interfaces
import type { Side } from "../../../../components-dev/compare/interfaces";
import type {
  CompList,
  ListSearch,
  UpcFile,
} from "../../../../interfaces/itemComps";
import type { BoxSearch } from "../interfaces";

/** The most names in one box: each is its own search of every week. */
const MAX_NAMES = 10;

/** What splits one name from the next in a box. */
const BETWEEN = /[\n\r,;]+/;

/** What a box on the search card asks for, or null when it is empty. `n` tells two pasted lists apart. */
export const boxSearch = (
  text: string,
  n: number,
  file: UpcFile | null,
): BoxSearch | null => {
  const listed = file?.lists[cleanName(text)];
  if (file && listed)
    return {
      kind: "upcs",
      label: file.name,
      name: asName(text),
      upcs: [...new Set(listed)],
      listed: true,
    };
  const names = [
    ...new Set(text.split(BETWEEN).map(cleanName).filter(Boolean)),
  ];
  if (!names.length) return null;
  if (CUT_SHORT.test(text))
    return { kind: "bad", why: "Excel cut these UPCs short (4.9E+10)" };
  const upcs = boxUpcs(text);
  if (!upcs) return { kind: "bad", why: "use names or UPCs, not both" };
  if (upcs.length)
    return {
      kind: "upcs",
      label: "Pasted UPCs",
      name: `UPC list ${n}`,
      upcs,
      listed: false,
    };
  if (names.some((name) => name.length < MIN_SEARCH))
    return {
      kind: "bad",
      why:
        names.length > 1
          ? `each name needs at least ${MIN_SEARCH} letters`
          : `type at least ${MIN_SEARCH} letters`,
    };
  if (names.length > MAX_NAMES)
    return { kind: "bad", why: `use ${MAX_NAMES} names at most` };
  return { kind: "names", names };
};

/** A list's name from what was typed: "coke zero" is "Coke zero". */
export const asName = (text: string) => {
  const name = text.trim().replace(/\s+/g, " ").slice(0, 40);
  return name.charAt(0).toUpperCase() + name.slice(1);
};

/** What stops the card searching, in a sentence, or null. */
export const blockedBy = (
  searches: Record<Side, BoxSearch | null>,
  file: UpcFile | null,
): string | null => {
  if (file?.error) return file.error;
  const empty = SIDES.filter((s) => !searches[s]);
  if (empty.length)
    return `List ${empty.join(" and List ")}: ${file ? `type a name to pick its items from ${file.name}` : "type an item name or paste UPCs"}`;
  const bad = SIDES.flatMap((s) => {
    const search = searches[s];
    return search?.kind === "bad" ? [`List ${s}: ${search.why}`] : [];
  });
  if (bad.length) return bad.join(" | ");
  const unused =
    file &&
    SIDES.every((s) => {
      const search = searches[s];
      return search?.kind === "upcs" && !search.listed;
    });
  return unused
    ? `Both lists have their own UPCs, so ${file.name} isn't used. Remove it, or type a name instead.`
    : null;
};

/** A search in words: "2 UPCs", or its names in quotes. */
export const searchWords = (search: BoxSearch | null) =>
  search?.kind === "names"
    ? search.names.map((name) => `"${name}"`).join(", ")
    : search?.kind === "upcs"
      ? plural(search.upcs.length, "UPC")
      : "";

/** Everything a box's answer depends on. Left without a side, it is both boxes'. */
export const askedFor = (
  scope: string,
  file: UpcFile | null,
  boxes: Record<Side, string>,
  side?: Side,
) =>
  JSON.stringify([
    scope,
    file?.name,
    file?.upcs.length,
    side ?? "both",
    ...(side ? [boxes[side]] : [boxes.A, boxes.B]),
  ]);

/** A box's text with one of its names changed for another. */
export const swapName = (text: string, from: string, to: string) =>
  text
    .split(BETWEEN)
    .filter((t) => t.trim())
    .map((t) => (cleanName(t) === from ? to : t.trim()))
    .join(", ");

/** Whether the two lists sold the same items, which leaves one of them with nothing to compare. */
export const sameItems = (found: Record<Side, ListSearch[]>) => {
  const list = (side: Side): CompList => ({
    id: side,
    name: "",
    searches: found[side],
    off: [],
    offSubs: [],
    shown: null,
  });
  const codes = pairCodes([list("A"), list("B")], { A: "A", B: "B" });
  const sold = new Set(
    SIDES.flatMap((s) =>
      found[s].flatMap((f) =>
        f.items.filter((i) => i.name !== NO_SALES).map((i) => i.code),
      ),
    ),
  );
  return SIDES.some((s) => ![...codes[s]].some((c) => sold.has(c)));
};
