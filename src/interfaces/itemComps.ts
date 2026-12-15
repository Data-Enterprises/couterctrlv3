/** The store or group and the week ending the page was last searched on. */
export interface CompSearch {
  group: boolean;
  /** The group's id, or the storeid. */
  id: number;
  name: string;
  /** yyyy-mm-dd: the last day of the last week. */
  weekEnding: string;
}

/** An item a search found. Units and carts are the report weeks' own; both are 0 for one that only sold before them. */
export interface FoundItem {
  code: string;
  name: string;
  units: number;
  carts: number;
  /** The discount a name search found it by, when the name is only in that. Null when it is in the item's own name; left out for UPCs. */
  discount?: string | null;
}

/** One search in a list: a name typed in, or UPCs pasted or uploaded. */
export interface ListSearch {
  /** The text searched, or what the UPCs came from ("Pasted UPCs", "pepsi.csv"). */
  label: string;
  kind: "name" | "upcs";
  /** The store or group and weeks it ran on, as `searchScope` writes them. */
  scope: string;
  /** Weeks that didn't load, so an item that only sold then may be missing. */
  missing: string[];
  items: FoundItem[];
}

/** A named list of items. An item left unticked stays in its search but out of the list. */
export interface CompList {
  id: string;
  name: string;
  searches: ListSearch[];
  off: string[];
  /** Sub departments left out whole, so an item that turns up in one later is left out too. */
  offSubs: string[];
  /** The search the editor shows, or null for every item. */
  shown: string | null;
}

/** The lists being compared, by id. */
export interface CompPair {
  A: string | null;
  B: string | null;
}

/** The page's two screens after a search. */
export type CompView = "lists" | "report";

/** Net sales, or units (pounds for a weighed item). */
export type CompMetric = "sales" | "qty";

/** The report's tabs. */
export type CompTab = "summary" | "movement" | "deals" | "baskets" | "boughtWith" | "vendors";

/** How the store list is ordered: List A's share of the two, or the two together. */
export type CompStoreSort = "share" | "total";

/** One item in one week at one store, split by price, price type and vendor. */
export interface CompRow {
  code: string;
  /** Its store, as a key of `stores`. */
  store: string;
  priceType: string;
  /** The price on file, and what was paid, to the cent. Per pound for a weighed item. */
  posted: number;
  paid: number;
  vendorId: string;
  vendorName: string;
  units: number;
  sales: number;
  /** The part of `sales` that has a usable recorded cost, and that cost. */
  costed: number;
  cogs: number;
}

/** A week's rows, and the codes they were asked for. A code with no rows didn't sell. */
export interface CompWeek {
  codes: string[];
  rows: CompRow[];
}

/** A shop. One storeid can be two of them, told apart by number. */
export interface CompStore {
  storeid: number;
  number: string;
  /** The name on its sales rows, for a store the user isn't assigned. */
  name: string;
}

/** One vendor's sales at one store in one week. */
export interface CompVendorRow {
  store: string;
  id: string;
  /** Blank where the sale carries no vendor. */
  name: string;
  sales: number;
  /** The part of `sales` that has a usable recorded cost, and that cost. */
  costed: number;
  cogs: number;
}

/** Some carts added up. */
export interface CartSums {
  carts: number;
  items: number;
  /** Before tax. */
  spend: number;
  /** Carts of 1 to 3 items. */
  small: number;
  /** Added on the page for a whole group: how many stores had any of these carts. */
  stores?: number;
}

/** The carts that held a list, and those holding it at a deal price or only at the regular one. */
export interface ListCarts {
  all: CartSums;
  deal: CartSums;
  regular: CartSums;
}

/** One shop's carts in one week. */
export interface CartPart {
  store: string;
  A: ListCarts;
  B: ListCarts;
  /** Carts that held both lists. */
  both: number;
}

/** What else was in one shop's carts in one week, neither list's items: each code beside how many of each list's carts had it. */
export interface AlongPart {
  store: string;
  codes: string[];
  A: number[];
  B: number[];
}

/** The search card as it was last filled in, so Back opens it the same way. */
export interface CompCard {
  boxes: { A: string; B: string };
  file: UpcFile | null;
}

/** A CSV of UPCs. On the search card, each list's name picks its items out of it. */
export interface UpcFile {
  name: string;
  upcs: string[];
  /** Each list's own UPCs, by name, when the file has a List column. */
  lists: Record<string, string[]>;
  /** Whether Excel cut any of the UPCs short. */
  cutShort: boolean;
  /** Why it can't be used, or null. */
  error: string | null;
}
