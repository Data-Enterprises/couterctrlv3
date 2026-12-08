/** The lists the export's presets offer. */
export type LpExportList = "transactions" | "cashiers" | "types" | "lanes" | "hours" | "items";

/** One preset: its name, what it holds and what one row of it is. */
export interface LpPreset {
  id: LpExportList;
  label: string;
  what: string;
  per: string;
}

/** Which transactions the Transactions preset holds: the tab's filters applied, or every one. */
export type TxScope = "filtered" | "all";
