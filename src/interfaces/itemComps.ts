/** How many weeks the report covers. The weeks before it and last year's cover the same number. */
export type CompWeeks = 4 | 6;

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
  /** The search whose results are showing, by label. */
  shown: string | null;
}

/** The lists being compared, by id. */
export interface CompPair {
  A: string | null;
  B: string | null;
}

/** The page's two screens after a search. */
export type CompView = "lists" | "report";
