// Interfaces
import type { Side } from "../../../../../components-dev/compare/interfaces";

/** Something bought alongside the lists: how many of each list's carts held it, and the percent of them. */
export interface AlongItem {
  code: string;
  name: string;
  carts: Record<Side, number>;
  share: Record<Side, number>;
}

/** How the items are listed: most common in either, or only those leaning to one list. */
export type AlongSort = "common" | Side;

/** The open item in some of the carts, a week's or a store's. */
export interface AlongCarts {
  /** The carts of each list that held it, and all of them. */
  held: Record<Side, number>;
  carts: Record<Side, number>;
  /** The percent. Null with no carts to work it out on. */
  share: Record<Side, number | null>;
}

/** The open item at one store. */
export interface AlongStore extends AlongCarts {
  key: string;
}
