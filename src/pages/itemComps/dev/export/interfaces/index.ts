/** The ready-made files. */
export type Preset = "upcsA" | "upcsB" | "items" | "stores";

/** By store: a row for each, or the group on one. */
export type StoreRows = "each" | "group";

/** A file before it is written out. */
export interface Sheet {
  headers: string[];
  rows: (string | number)[][];
}
