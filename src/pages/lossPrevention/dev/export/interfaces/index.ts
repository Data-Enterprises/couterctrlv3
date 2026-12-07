/** The lists the export's presets offer. */
export type LpExportList = "transactions" | "cashiers" | "types" | "lanes" | "hours" | "items";

/** Which transactions the Transactions preset holds: the tab's filters applied, or every one. */
export type TxScope = "filtered" | "all";
