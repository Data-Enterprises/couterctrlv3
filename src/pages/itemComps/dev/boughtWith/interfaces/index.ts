// Interfaces
import type { Side } from "../../../../../components-dev/compare/interfaces";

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
  /** Its share in the weeks before. Null for a store with no carts then. */
  prior: AlongCarts["share"] | null;
}
