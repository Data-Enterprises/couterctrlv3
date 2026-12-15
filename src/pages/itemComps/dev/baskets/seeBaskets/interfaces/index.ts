// Interfaces
import type { TransactionListItem } from "../../../../../../interfaces";

/** How a basket bought the list: on deal, at the regular price, or at neither, such as cost. */
export type BasketKind = "deal" | "regular" | "other";

/** Which baskets the window lists. */
export type BasketFilter = "all" | "deal" | "regular";

/** One basket that held the list: when and where it rang, what it came to, and its lines. */
export interface SeenBasket {
  id: string;
  date: string;
  terminal: string;
  saleId: string;
  kind: BasketKind;
  items: number;
  /** Before tax, as the basket figures count it. */
  spend: number;
  lines: TransactionListItem[];
}

/** Where the window looks: a store's id, and which of its shops when two share it. */
export interface BasketScope {
  storeid: number;
  storeNumber: string | null;
}
