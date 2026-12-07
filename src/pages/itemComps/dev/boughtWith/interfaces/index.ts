// Interfaces
import type { Side } from "../../../../../components-dev/compare/interfaces";

/** Something bought alongside the lists, and the percent of each list's carts that held it. */
export interface AlongItem {
  code: string;
  name: string;
  share: Record<Side, number>;
}

/** How the items are ordered: most common in either, or leaning furthest to one list. */
export type AlongSort = "common" | Side;
