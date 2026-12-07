/** The lists the export's presets offer. */
export type LpExportList = "transactions" | "cashiers" | "types" | "lanes" | "hours" | "items";

/** Which transactions the Transactions preset holds: the tab's filters applied, or every one. */
export type TxScope = "filtered" | "all";

/** What a custom export can group by. */
export type CustomDim = "cashier" | "lane" | "type" | "day" | "hour" | "item";

/** The figures a custom export can show for each group. */
export type CustomFigure = "trans" | "qty" | "amount" | "avgTicket" | "biggest";

/** A custom export's table: its columns and its rows by column key. */
export interface CustomTable {
  columns: { key: string; label: string }[];
  rows: Record<string, string>[];
}
